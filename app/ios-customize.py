# Capacitor'ün ürettiği iOS projesine Kat Karşılığı ayarlarını uygular (tekrar çalıştırılabilir).
import json,os,re,shutil,plistlib
A='ios/App/App'
ADMOB_UYGULAMA='ca-app-pub-2406313900920419~4547841287' # Burak'ın AdMob hesabı, Kat Karşılığı iOS
# Google'ın önerdiği SKAdNetwork listesi (developers.google.com/admob/ios/3p-skadnetworks, Aralık 2026)
SKAD='cstr6suwn9 4fzdc2evr5 2fnua5tdw4 ydx93a7ass p78axxw29g v72qych5uu ludvb6z3bs cp8zw746q7 3sh42y64q3 c6k4g5qg8m s39g8k73mm wg4vff78zm 3qy4746246 f38h382jlk hs6bdukanm mlmmfzh3r3 v4nxqhlyqp wzmmz9fp6w su67r6k2v3 yclnxrl5pm t38b2kh725 7ug5zh24hu gta9lk7p23 vutu7akeur y5ghdn5j9k v9wttpbfk9 n38lu8286q 47vhws6wlr kbd757ywx3 9t245vhmpl a2p9lx4jpn 22mmun2rn5 44jx6755aq k674qkevps 4468km3ulz 2u9pt9hc89 8s468mfl3y klf5c3l5u5 ppxm28t8ap kbmxgpxpgc uw77j35x4d 578prtvx9j 4dzt52r2t5 tl55sbb4fm c3frkrj4fj e5fvkxwrpn 8c4e2ghe7u 3rd42ekr43 97r2b46745 3qcr597p9d'.split()
d=f'{A}/Assets.xcassets/AppIcon.appiconset'
for f in os.listdir(d):
    if f.endswith('.png'): os.remove(os.path.join(d,f))
shutil.copy('ios-assets/AppIcon-1024.png',f'{d}/AppIcon-1024.png')
json.dump({"images":[{"filename":"AppIcon-1024.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}},open(f'{d}/Contents.json','w'),indent=2)
for n in os.listdir(f'{A}/Assets.xcassets/Splash.imageset'):
    if n.endswith('.png'): shutil.copy('ios-assets/splash.png',f'{A}/Assets.xcassets/Splash.imageset/{n}')
p=f'{A}/Info.plist'; i=plistlib.load(open(p,'rb'))
i.update({'CFBundleDevelopmentRegion':'tr','CFBundleDisplayName':'Kat Karşılığı','ITSAppUsesNonExemptEncryption':False,'UIRequiresFullScreen':True,'UIViewControllerBasedStatusBarAppearance':False,'UIStatusBarStyle':'UIStatusBarStyleLightContent','UIRequiredDeviceCapabilities':['arm64'],
 'UISupportedInterfaceOrientations':['UIInterfaceOrientationPortrait'],'UISupportedInterfaceOrientations~ipad':['UIInterfaceOrientationPortrait'],'GADApplicationIdentifier':ADMOB_UYGULAMA,'SKAdNetworkItems':[{'SKAdNetworkIdentifier':x+'.skadnetwork'} for x in SKAD],
 'NSUserTrackingUsageDescription':'Bu izin sana daha ilgili reklamlar göstermek için kullanılır. İzin vermesen de oyunun tamamı çalışır.'})
plistlib.dump(i,open(p,'wb'))
p=f'{A}/Base.lproj/LaunchScreen.storyboard'; s=open(p).read()
s=re.sub(r'<color key="backgroundColor" [^>]*/>','<color key="backgroundColor" red="0.086" green="0.247" blue="0.596" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>',s,count=1).replace('contentMode="scaleAspectFill"','contentMode="scaleAspectFit"'); open(p,'w').write(s)
p='ios/App/App.xcodeproj/project.pbxproj'; s=open(p).read(); s=s.replace('TARGETED_DEVICE_FAMILY = "1,2";','TARGETED_DEVICE_FAMILY = 1;'); open(p,'w').write(s)
print('iOS ayarları uygulandı')
