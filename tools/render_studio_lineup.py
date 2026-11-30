import math
import subprocess
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector

ROOT = Path(__file__).resolve().parents[1]
SCREENS = ROOT / "assets" / "screens"
STUDIO = ROOT / "assets" / "studio"
STUDIO.mkdir(parents=True, exist_ok=True)


def enable_metal_gpu(scene):
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        if hasattr(prefs, "refresh_devices"):
            prefs.refresh_devices()
        else:
            prefs.get_devices()
        gpu_found = False
        for dev in prefs.devices:
            if dev.type == "METAL":
                dev.use = True
                gpu_found = True
            else:
                dev.use = False
        if not gpu_found:
            for dev in prefs.devices:
                dev.use = True
        scene.cycles.device = "GPU"
        print("Cycles compute devices:", [(d.name, d.type, d.use) for d in prefs.devices])
    except Exception as exc:
        print("GPU fallback:", exc)
        scene.cycles.device = "CPU"


def material(name, color, roughness, metallic=0.0):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return result, shader


def outline(width, height, radius):
    points = []
    corners = ((1, 1), (-1, 1), (-1, -1), (1, -1))
    for index, (sx, sy) in enumerate(corners):
        cx, cy = sx * (width / 2 - radius), sy * (height / 2 - radius)
        for step in range(13):
            theta = math.radians(90 * index + 90 * step / 12)
            points.append((cx + radius * math.cos(theta), cy + radius * math.sin(theta)))
    return points


def layer(name, width, height, radius, depth, finish, parent, bevel=0.0):
    points = outline(width, height, radius)
    count = len(points)
    vertices = [(x, y, depth[-1]) for x, y in points]
    faces = [tuple(range(count))]
    if len(depth) == 2:
        vertices += [(x, y, depth[0]) for x, y in points]
        faces += [tuple(reversed(range(count, 2 * count)))]
        for index in range(count):
            next_index = (index + 1) % count
            faces.append((next_index, index, index + count, next_index + count))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for face in list(mesh.polygons)[2:]:
        face.use_smooth = True
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        x, y = points[loop.vertex_index % count]
        uv.data[loop.index].uv = (x / width + 0.5, y / height + 0.5)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(finish)
    if bevel:
        modifier = obj.modifiers.new("Machined edge", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
        modifier.harden_normals = True
    return obj


def get_ratio(img_path):
    img = bpy.data.images.load(str(img_path))
    w, h = img.size[0], img.size[1]
    return img, w / h


def device_rig(name, img_path, height, position, yaw, roll, alloy, bezel, tilt=83, corner_r=0.18, emit=1.02):
    image, ratio = get_ratio(img_path)
    display_height = height - 0.105
    display_width = ratio * display_height
    width = display_width + 0.105
    rig = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(rig)
    rotation = (
        Quaternion((0, 0, 1), math.radians(yaw))
        @ Quaternion((1, 0, 0), math.radians(tilt))
        @ Quaternion((0, 0, 1), math.radians(roll))
    )
    rig.rotation_mode = "QUATERNION"
    rig.rotation_quaternion = rotation
    body = layer(f"{name}_frame", width, height, corner_r, (-0.073, 0.053), alloy, rig, 0.022)
    layer(f"{name}_bezel", width - 0.028, height - 0.028, corner_r - 0.015, (0.043, 0.069), bezel, rig, 0.007)
    glass, shader = material(f"{name}_screen", (0.007, 0.007, 0.008), 0.21)
    shader.inputs["Specular IOR Level"].default_value = 0.24
    shader.inputs["Emission Strength"].default_value = emit
    tex = glass.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = image
    glass.node_tree.links.new(tex.outputs["Color"], shader.inputs["Emission Color"])
    layer(f"{name}_display", display_width, display_height, corner_r - 0.035, (0.070,), glass, rig)
    button = layer(f"{name}_key", 0.04, 0.28, 0.018, (-0.03, 0.015), alloy, rig, 0.007)
    if ratio > 1:
        button.location = (-0.32, height / 2 - 0.002, 0)
        button.rotation_euler.z = math.pi / 2
    else:
        button.location = (width / 2 - 0.002, 0.32, 0)
    bottom = min((rotation @ vertex.co).z for vertex in body.data.vertices)
    rig.location = (*position, -bottom + 0.005)


def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def area_light(name, location, energy, color, size, target, height=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.color, data.size = energy, color, size
    if height is not None:
        data.shape, data.size_y = "RECTANGLE", height
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim(obj, target)


def setup_scene(samples, world_color, world_strength, floor_color, floor_roughness):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    enable_metal_gpu(scene)
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.view_settings.view_transform = "AgX"
    scene.world = bpy.data.worlds.new("StudioWorld")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*world_color, 1)
    bg.inputs["Strength"].default_value = world_strength

    floor, _ = material("StudioSurface", floor_color, floor_roughness)
    bpy.ops.mesh.primitive_plane_add(size=220)
    bpy.context.object.data.materials.append(floor)
    bezel, _ = material("GlassBezel", (0.009, 0.009, 0.010), 0.25)
    cam_data = bpy.data.cameras.new("StudioCam")
    cam = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam, cam_data, bezel


def save_outputs(scene, stem, width, aspect):
    png_tmp = STUDIO / f"_{stem}.png"
    jpg_out = STUDIO / f"{stem}.jpg"
    webp_out = STUDIO / f"{stem}.webp"
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width / aspect)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(png_tmp)
    bpy.ops.render.render(write_still=True)
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 88
    bpy.data.images["Render Result"].save_render(str(jpg_out), scene=scene)
    subprocess.run(["cwebp", "-quiet", "-q", "88", "-m", "6", "-sharp_yuv", str(png_tmp), "-o", str(webp_out)], check=True)
    png_tmp.unlink(missing_ok=True)
    print(f"Rendered {webp_out.name} ({scene.render.resolution_x}x{scene.render.resolution_y})")


def render_all(samples=40):
    # 1. STACK112 — Dual Portrait iPhones on warm limestone daylight surface
    scene, cam, cam_data, bezel = setup_scene(samples, (0.76, 0.78, 0.82), 0.52, (0.64, 0.63, 0.59), 0.70)
    alloy, _ = material("MidnightSlate", (0.14, 0.17, 0.23), 0.26, 0.88)
    device_rig("StackSummary", SCREENS / "stack112_2.png", 2.38, (0.72, 0.36), -14, -11, alloy, bezel)
    device_rig("StackHome", SCREENS / "stack112_1.png", 2.56, (-0.62, -0.40), 9, 9, alloy, bezel)
    area_light("Key", (-3.2, -2.2, 5.0), 1080, (1.0, 0.98, 0.92), 2.8, (0, 0, 1.0), 3.4)
    area_light("Rim", (2.8, 1.8, 3.6), 240, (0.86, 0.92, 1.0), 1.1, (0, 0, 1.1), 2.6)
    cam.location = (1.15, -6.75, 3.25)
    aim(cam, (0.02, 0.0, 1.20))
    cam_data.lens = 58
    save_outputs(scene, "stack112-studio", 1440, 16 / 10)

    # 2. Project: NULL — Dual Landscape Titanium on dark obsidian stage
    scene, cam, cam_data, bezel = setup_scene(samples, (0.05, 0.06, 0.07), 0.20, (0.016, 0.018, 0.021), 0.54)
    alloy, _ = material("ObsidianTitanium", (0.19, 0.21, 0.23), 0.24, 0.90)
    device_rig("NullArena", SCREENS / "null_arena_clean.png", 1.34, (-0.52, -0.28), 10, -5, alloy, bezel, tilt=76, emit=1.12)
    device_rig("NullSlash", SCREENS / "null_slash_clean.png", 1.24, (0.98, 0.58), -15, 7, alloy, bezel, tilt=80, emit=1.08)
    area_light("CoolKey", (-2.6, -2.5, 3.6), 220, (0.84, 0.95, 1.0), 2.5, (0.1, 0.1, 0.7))
    area_light("PhosphorRim", (2.2, 1.6, 2.5), 145, (0.76, 1.0, 0.84), 0.85, (0.1, 0.1, 0.7), 2.0)
    area_light("SoftFill", (1.8, -4.2, 2.6), 45, (0.95, 0.96, 1.0), 2.8, (0, 0, 0.8))
    cam.location = (0.55, -5.55, 2.22)
    aim(cam, (0.14, 0.08, 0.68))
    cam_data.lens = 54
    save_outputs(scene, "project-null-studio", 1440, 16 / 10)

    # 3. RIVAL — Landscape Counter 4K + HUD Combat on warm canvas-stone surface
    scene, cam, cam_data, bezel = setup_scene(samples, (0.72, 0.74, 0.78), 0.50, (0.62, 0.59, 0.54), 0.68)
    alloy, _ = material("GraphiteSteel", (0.22, 0.22, 0.24), 0.25, 0.88)
    device_rig("RivalCounter", SCREENS / "rival_counter_4k.png", 1.40, (-0.42, -0.24), 8, -4, alloy, bezel, tilt=76, emit=1.05)
    device_rig("RivalHUD", SCREENS / "rival_hud_clean.png", 1.24, (1.05, 0.62), -16, 8, alloy, bezel, tilt=81, emit=1.0)
    area_light("ArenaKey", (-3.0, -2.2, 4.6), 1020, (1.0, 0.96, 0.90), 2.7, (0.15, 0.1, 0.75), 3.2)
    area_light("CoolRim", (2.4, 1.8, 3.0), 210, (0.82, 0.93, 1.0), 1.0, (0.15, 0.1, 0.75), 2.2)
    cam.location = (0.62, -5.65, 2.28)
    aim(cam, (0.18, 0.10, 0.70))
    cam_data.lens = 54
    save_outputs(scene, "rival-studio", 1440, 16 / 10)

    # 4. WEASHION — Dual Portrait iPhones on atelier warm ivory linen-stone
    scene, cam, cam_data, bezel = setup_scene(samples, (0.80, 0.79, 0.76), 0.56, (0.73, 0.69, 0.64), 0.72)
    alloy, _ = material("ChampagneSilver", (0.46, 0.42, 0.37), 0.22, 0.88)
    device_rig("WeashionFit", SCREENS / "weashion_2.png", 2.38, (0.72, 0.36), -14, -11, alloy, bezel, emit=0.98)
    device_rig("WeashionToday", SCREENS / "weashion_1.png", 2.56, (-0.62, -0.40), 9, 9, alloy, bezel, emit=0.98)
    area_light("AtelierKey", (-3.2, -2.1, 5.1), 1120, (1.0, 0.97, 0.91), 2.9, (0, 0, 1.0), 3.5)
    area_light("WarmRim", (2.8, 1.7, 3.5), 210, (1.0, 0.95, 0.88), 1.1, (0, 0, 1.1), 2.6)
    cam.location = (1.15, -6.75, 3.25)
    aim(cam, (0.02, 0.0, 1.20))
    cam_data.lens = 58
    save_outputs(scene, "weashion-studio", 1440, 16 / 10)

    # 5. YUGEN · SentiVision — Dual Portrait Gallery Surface
    scene, cam, cam_data, bezel = setup_scene(samples, (0.75, 0.79, 0.83), 0.55, (0.66, 0.69, 0.72), 0.70)
    alloy, _ = material("GallerySilver", (0.42, 0.45, 0.48), 0.23, 0.87)
    device_rig("YugenQuote", SCREENS / "yugen_app_2.png", 2.38, (0.72, 0.36), -14, -11, alloy, bezel, emit=0.97)
    device_rig("YugenHome", SCREENS / "yugen_app_1.png", 2.56, (-0.62, -0.40), 9, 9, alloy, bezel, emit=0.97)
    area_light("GalleryKey", (-3.1, -2.2, 5.0), 1080, (0.98, 0.99, 1.0), 2.8, (0, 0, 1.0), 3.4)
    area_light("MistRim", (2.8, 1.7, 3.5), 220, (0.88, 0.94, 1.0), 1.1, (0, 0, 1.1), 2.6)
    cam.location = (1.15, -6.75, 3.25)
    aim(cam, (0.02, 0.0, 1.20))
    cam_data.lens = 58
    save_outputs(scene, "yugen-studio", 1440, 16 / 10)

    # 6. WAVY — Dual Portrait iPhones on cool pale mist
    scene, cam, cam_data, bezel = setup_scene(samples, (0.73, 0.77, 0.82), 0.52, (0.60, 0.63, 0.67), 0.68)
    alloy, _ = material("OceanSlate", (0.18, 0.22, 0.28), 0.25, 0.88)
    device_rig("WavyRank", SCREENS / "wavy_2.png", 2.38, (0.72, 0.36), -14, -11, alloy, bezel, emit=1.02)
    device_rig("WavyGlobe", SCREENS / "wavy_1.png", 2.56, (-0.62, -0.40), 9, 9, alloy, bezel, emit=1.04)
    area_light("WaveKey", (-3.2, -2.1, 5.0), 1060, (0.97, 0.98, 1.0), 2.8, (0, 0, 1.0), 3.4)
    area_light("BlueRim", (2.8, 1.7, 3.5), 230, (0.84, 0.91, 1.0), 1.1, (0, 0, 1.1), 2.6)
    cam.location = (1.15, -6.75, 3.25)
    aim(cam, (0.02, 0.0, 1.20))
    cam_data.lens = 58
    save_outputs(scene, "wavy-studio", 1440, 16 / 10)


if __name__ == "__main__":
    samples_arg = int(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv and len(sys.argv) > sys.argv.index("--") + 1 else 40
    render_all(samples=samples_arg)
