import json
import plistlib
import sys
from pathlib import Path
from zipfile import ZipFile

ipa, = Path("build/ios/ipa").glob("*.ipa")
with ZipFile(ipa) as archive:
    root, = [p for p in archive.namelist() if p.startswith("Payload/") and p.endswith(".app/Info.plist") and p.count("/") == 2]
    info = plistlib.loads(archive.read(root))
    app = root[:-len("Info.plist")]
    assert app + "public/index.html" in archive.namelist()
    assert app + "PrivacyInfo.xcprivacy" in archive.namelist()
    assert any(p.startswith(app + "Base.lproj/Main.storyboardc/") for p in archive.namelist())
assert info["CFBundleIdentifier"] == "tw.yiys.phototoolbox"
assert info["CFBundleVersion"] == sys.argv[1]
assert info["CFBundleShortVersionString"] == json.loads(Path("package.json").read_text())["version"]
scene, = info["UIApplicationSceneManifest"]["UISceneConfigurations"]["UIWindowSceneSessionRoleApplication"]
assert scene["UISceneDelegateClassName"].endswith(".PhotoSceneDelegate")
assert "$(" not in scene["UISceneDelegateClassName"]
assert scene["UISceneStoryboardFile"] == "Main"
print(ipa, info["CFBundleShortVersionString"], info["CFBundleVersion"], scene["UISceneDelegateClassName"])
