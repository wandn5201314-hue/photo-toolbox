"""Configure the generated Capacitor 7 CocoaPods target, also on repeated builds."""
import json
import plistlib
import re
from pathlib import Path

app = Path("ios/App/App")
plist = app / "Info.plist"
delegate = app / "AppDelegate.swift"
info = plistlib.loads(plist.read_bytes())
swift = delegate.read_text()
scene = Path("scripts/PhotoSceneDelegate.swift").read_text().strip()
manifest = {
    "UIApplicationSupportsMultipleScenes": False,
    "UISceneConfigurations": {"UIWindowSceneSessionRoleApplication": [{
        "UISceneConfigurationName": "Default Configuration",
        "UISceneDelegateClassName": "$(PRODUCT_MODULE_NAME).PhotoSceneDelegate",
        "UISceneStoryboardFile": "Main",
    }]},
}
if info.get("UIApplicationSceneManifest", manifest) != manifest:
    raise SystemExit("現有 UIScene 設定不同，請先比對原生專案")
if "class PhotoSceneDelegate:" in swift and scene not in swift:
    raise SystemExit("現有 PhotoSceneDelegate 與範本不同")
if "class AppDelegate:" not in swift or "var window: UIWindow?" not in swift:
    raise SystemExit("無法辨識 AppDelegate，請核對 Capacitor 範本")
if "CAPBridgeViewController" not in (app / "Base.lproj/Main.storyboard").read_text():
    raise SystemExit("Main storyboard 缺少 Capacitor 啟動控制器")
info.update({
    "UIApplicationSceneManifest": manifest,
    "ITSAppUsesNonExemptEncryption": False,
    "NSCameraUsageDescription": "拍攝要在本機處理的照片。",
    "NSPhotoLibraryUsageDescription": "選取要在本機處理的照片。",
    "NSPhotoLibraryAddUsageDescription": "將你選擇的輸出圖片儲存到相簿。",
})
if scene not in swift:
    delegate.write_text(swift.rstrip() + "\n\n" + scene + "\n")
plist.write_bytes(plistlib.dumps(info, sort_keys=False))
for path, pattern in (
    (app.parent / "App.xcodeproj/project.pbxproj", r"(IPHONEOS_DEPLOYMENT_TARGET = )([\d.]+)"),
    (app.parent / "Podfile", r"(platform :ios, ')([\d.]+)"),
):
    content = path.read_text()
    if not re.search(pattern, content):
        raise SystemExit(f"無法辨識最低 iOS 設定：{path}")
    path.write_text(re.sub(pattern, lambda m: m[1] + "15.0" if int(m[2].split(".")[0]) < 15 else m[0], content))
# Podspecs can still select iOS 14 even when the application's minimum is 15.
podfile = app.parent / "Podfile"
pod_text = podfile.read_text()
hook = "  assertDeploymentTarget(installer)"
minimum = """  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      current = config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
      if current && Gem::Version.new(current) < Gem::Version.new('15.0')
        config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
      end
    end
  end"""
if minimum not in pod_text:
    if pod_text.count(hook) != 1:
        raise SystemExit("無法辨識 CocoaPods post_install hook")
    podfile.write_text(pod_text.replace(hook, hook + "\n" + minimum))

project = app.parent / "App.xcodeproj/project.pbxproj"
version = json.loads(Path("package.json").read_text())["version"]
if not re.fullmatch(r"\d+\.\d+\.\d+", version):
    raise SystemExit("iOS 版本需為三段數字")
text, count = re.subn(r"MARKETING_VERSION = [^;]+;", f"MARKETING_VERSION = {version};", project.read_text())
if not count:
    raise SystemExit("找不到 Xcode MARKETING_VERSION")
project.write_text(text)

privacy = app / "PrivacyInfo.xcprivacy"
data = plistlib.loads(privacy.read_bytes()) if privacy.exists() else {}
apis = data.setdefault("NSPrivacyAccessedAPITypes", [])
category = "NSPrivacyAccessedAPICategoryFileTimestamp"
entry = next((item for item in apis if item["NSPrivacyAccessedAPIType"] == category), None)
if entry is None:
    entry = {"NSPrivacyAccessedAPIType": category}
    apis.append(entry)
reasons = entry.setdefault("NSPrivacyAccessedAPITypeReasons", [])
if "C617.1" not in reasons:
    reasons.append("C617.1")
privacy.write_bytes(plistlib.dumps(data, sort_keys=False))
