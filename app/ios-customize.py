# Capacitor'ün ürettiği iOS projesine Kat Karşılığı ayarlarını uygular (tekrar çalıştırılabilir).
import json,os,re,shutil,plistlib
A='ios/App/App'
ADMOB_UYGULAMA='ca-app-pub-3940256099942544~1458002511' # Google'ın deneme kimliği; AdMob hesabı açılınca değişecek
d=f'{A}/Assets.xcassets/AppIcon.appiconset'
for f in os.listdir(d):
    if f.endswith('.png'): os.remove(os.path.join(d,f))
shutil.copy('ios-assets/AppIcon-1024.png',f'{d}/AppIcon-1024.png')
json.dump({"images":[{"filename":"AppIcon-1024.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}},open(f'{d}/Contents.json','w'),indent=2)
for n in os.listdir(f'{A}/Assets.xcassets/Splash.imageset'):
    if n.endswith('.png'): shutil.copy('ios-assets/splash.png',f'{A}/Assets.xcassets/Splash.imageset/{n}')
p=f'{A}/Info.plist'; i=plistlib.load(open(p,'rb'))
i.update({'CFBundleDevelopmentRegion':'tr','CFBundleDisplayName':'Kat Karşılığı','ITSAppUsesNonExemptEncryption':False,'UIRequiresFullScreen':True,'UIViewControllerBasedStatusBarAppearance':False,'UIStatusBarStyle':'UIStatusBarStyleLightContent','UIRequiredDeviceCapabilities':['arm64'],
 'UISupportedInterfaceOrientations':['UIInterfaceOrientationPortrait'],'UISupportedInterfaceOrientations~ipad':['UIInterfaceOrientationPortrait'],'GADApplicationIdentifier':ADMOB_UYGULAMA,'SKAdNetworkItems':[{'SKAdNetworkIdentifier':'cstr6suwn9.skadnetwork'}]})
plistlib.dump(i,open(p,'wb'))
p=f'{A}/Base.lproj/LaunchScreen.storyboard'; s=open(p).read()
s=re.sub(r'<color key="backgroundColor" [^>]*/>','<color key="backgroundColor" red="0.086" green="0.247" blue="0.596" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>',s,count=1).replace('contentMode="scaleAspectFill"','contentMode="scaleAspectFit"'); open(p,'w').write(s)
p='ios/App/App.xcodeproj/project.pbxproj'; s=open(p).read(); s=s.replace('TARGETED_DEVICE_FAMILY = "1,2";','TARGETED_DEVICE_FAMILY = 1;'); open(p,'w').write(s)
print('iOS ayarları uygulandı')
