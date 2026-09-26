import zipfile, os

OUT_JAR = "/home/admin/.local/share/FreesmLauncher/instances/1.20.1/minecraft/mods/travelfix-cataclysm-compat-1.0.2.jar"
OLD_JAR = "/home/admin/.local/share/FreesmLauncher/instances/1.20.1/minecraft/mods/travelfix-cataclysm-compat-1.0.1.jar"
CLASS_ROOT = "/home/admin/dev/minecraft-modpack/travelfix-build/out"
RES_ROOT = "/home/admin/dev/minecraft-modpack/travelfix-build/resources"

if os.path.exists(OLD_JAR):
    os.remove(OLD_JAR)
    print("removed old jar:", OLD_JAR)

zf = zipfile.ZipFile(OUT_JAR, 'w', zipfile.ZIP_DEFLATED)

for root, dirs, files in os.walk(CLASS_ROOT):
    for fn in files:
        full = os.path.join(root, fn)
        arc = os.path.relpath(full, CLASS_ROOT)
        zf.write(full, arc)

for root, dirs, files in os.walk(RES_ROOT):
    for fn in files:
        full = os.path.join(root, fn)
        arc = os.path.relpath(full, RES_ROOT)
        zf.write(full, arc)

zf.close()
print("built:", OUT_JAR, os.path.getsize(OUT_JAR), "bytes")

zf2 = zipfile.ZipFile(OUT_JAR)
print("testzip:", zf2.testzip())
for n in sorted(zf2.namelist()):
    print(" ", n)

js = zf2.read('coremods/travelfix_cataclysm_compat.js').decode('utf-8')
print()
print("return classNode count in packaged js:", js.count('return classNode'))
