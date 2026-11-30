import fs from 'node:fs';
import xcode from 'xcode';

const path = 'ios/App/App.xcodeproj/project.pbxproj';
const project = xcode.project(path).parseSync();
const name = 'PrivacyInfo.xcprivacy';
const group = project.findPBXGroupKey({ path: 'App' });
if (!group) throw new Error('缺少 Xcode App 群組');
if (!project.hasFile(name)) {
  const file = project.addResourceFile(name, { target: project.getFirstTarget().uuid }, group);
  const reference = project.pbxFileReferenceSection()[file.fileRef];
  reference.lastKnownFileType = 'text.xml';
  delete reference.explicitFileType;
  delete reference.fileEncoding;
  fs.writeFileSync(path, project.writeSync());
}
