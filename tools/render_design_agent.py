import math
import subprocess
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
SCREEN_PNG = ROOT / "assets" / "screens" / "design_agent_workspace.png"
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
        for dev in prefs.devices:
            dev.use = (dev.type == "METAL")
        scene.cycles.device = "GPU"
        print("Cycles Metal devices:", [(d.name, d.type, d.use) for d in prefs.devices])
    except Exception as exc:
        print("Metal GPU fallback:", exc)
        scene.cycles.device = "CPU"


def make_mat(name, color, roughness=0.4, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def make_screen_mat(name, image_path):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(image_path))
    tex.extension = "CLIP"
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = 1.08
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def rounded_rect_points(w, h, r, segs=10):
    pts = []
    corners = ((1, 1), (-1, 1), (-1, -1), (1, -1))
    for idx, (sx, sy) in enumerate(corners):
        cx = sx * (w / 2 - r)
        cy = sy * (h / 2 - r)
        for s in range(segs + 1):
            a = math.radians(90 * idx + 90 * s / segs)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def make_slab_panel(name, w, h, r, z0, z1, mat, parent=None, bevel=0.0):
    pts = rounded_rect_points(w, h, r)
    n = len(pts)
    verts = [(x, y, z1) for x, y in pts] + [(x, y, z0) for x, y in pts]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((j, i, i + n, j + n))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        x, y = pts[loop.vertex_index % n]
        uv.data[loop.index].uv = (x / w + 0.5, y / h + 0.5)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    obj.data.materials.append(mat)
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
    return obj


def build_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    enable_metal_gpu(scene)
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3

    scene.render.resolution_x = 1440
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.08

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.016, 0.017, 0.02, 1.0)
    bg.inputs[1].default_value = 0.35

    floor_mat = make_mat("ObsidianDesk", (0.036, 0.038, 0.043), roughness=0.42, metallic=0.12)
    backdrop_mat = make_mat("StudioWall", (0.024, 0.026, 0.030), roughness=0.92)
    chassis_mat = make_mat("AnodizedAlum", (0.12, 0.125, 0.138), roughness=0.28, metallic=0.88)
    bezel_mat = make_mat("BlackGlassBezel", (0.018, 0.019, 0.022), roughness=0.14, metallic=0.1)
    stand_mat = make_mat("BrushedStand", (0.16, 0.165, 0.178), roughness=0.24, metallic=0.92)
    screen_mat = make_screen_mat("DesignAgentScreen", SCREEN_PNG)

    # Floor & studio backdrop
    bpy.ops.mesh.primitive_plane_add(size=24.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(floor_mat)

    bpy.ops.mesh.primitive_plane_add(size=24.0, location=(0, 4.2, 4.0), rotation=(math.radians(90), 0, 0))
    bpy.context.active_object.data.materials.append(backdrop_mat)

    # Frameless Studio Display assembly
    rig = bpy.data.objects.new("StudioDisplayRig", None)
    bpy.context.collection.objects.link(rig)
    rig.location = (0.0, 0.0, 1.48)
    rig.rotation_euler = (math.radians(86.5), 0.0, math.radians(-6.5))

    # Chassis & bezel & 16:10 display screen (3.36 x 2.10)
    make_slab_panel("AlumBody", 3.54, 2.28, 0.08, -0.095, 0.0, chassis_mat, parent=rig, bevel=0.014)
    make_slab_panel("GlassBezel", 3.48, 2.22, 0.06, 0.0, 0.012, bezel_mat, parent=rig)
    make_slab_panel("ActiveScreen", 3.36, 2.10, 0.018, 0.012, 0.016, screen_mat, parent=rig)

    # Minimal anodized L-stand
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.24, 0.62))
    neck = bpy.context.active_object
    neck.scale = (0.48, 0.04, 1.18)
    neck.rotation_euler = (math.radians(-6), 0, math.radians(-6.5))
    bpy.ops.object.transform_apply(scale=True)
    neck.data.materials.append(stand_mat)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.14, 0.025))
    foot = bpy.context.active_object
    foot.scale = (1.18, 0.82, 0.045)
    foot.rotation_euler = (0, 0, math.radians(-6.5))
    bpy.ops.object.transform_apply(scale=True)
    foot.data.materials.append(stand_mat)
    fb = foot.modifiers.new("Bevel", "BEVEL")
    fb.width = 0.01
    fb.segments = 3

    # Subtle museum edge lighting (keeps screen colors 100% clean & glare-free!)
    def add_area(name, loc, target, energy, sx, sy, color):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.shape = "RECTANGLE"
        ld.size = sx
        ld.size_y = sy
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_area("TopRim", (-0.6, -1.0, 4.4), (0.0, 0.0, 1.5), 260.0, 4.0, 0.9, (0.98, 0.96, 0.92))
    add_area("SideRim", (3.8, -0.5, 2.0), (0.0, 0.0, 1.4), 160.0, 1.2, 2.4, (0.85, 0.90, 1.0))
    add_area("VermilionFloorBounce", (-3.2, -1.6, 0.65), (0.0, 0.0, 0.6), 45.0, 1.0, 0.8, (0.92, 0.22, 0.10))

    # Camera framed straight-enough to keep UI crystal legible while feeling genuinely 3D
    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = 54
    cam = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = (-0.42, -5.05, 1.55)
    cam.rotation_euler = (Vector((0.02, 0.0, 1.38)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    png_path = STUDIO / "design-agent-studio.png"
    jpg_path = STUDIO / "design-agent-studio.jpg"
    webp_path = STUDIO / "design-agent-studio.webp"
    scene.render.filepath = str(png_path)
    bpy.ops.render.render(write_still=True)

    subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "90", str(png_path), "--out", str(jpg_path)], check=True)
    subprocess.run(["cwebp", "-q", "90", str(png_path), "-o", str(webp_path)], check=True)
    png_path.unlink(missing_ok=True)
    print("Rendered display studio shot:", webp_path, jpg_path)


if __name__ == "__main__":
    build_scene()
