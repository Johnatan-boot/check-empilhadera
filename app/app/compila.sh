set -e
J=/usr/lib/android-sdk/platforms/android-23/android.jar; [ -f $J ] || J=/usr/lib/android-sdk/platforms/android-23/android.jar
export JAVA_TOOL_OPTIONS=
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -F base.apk -0 arsc -0 woff2
rm -rf obj; mkdir obj; javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $J -d obj src/br/com/checklist/empilhadeiras/*.java
dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex obj
aapt add base.apk classes.dex
[ -f chave.jks ] || keytool -genkeypair -keystore chave.jks -storepass empilhadeiras -keypass empilhadeiras -alias app -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Checklist Empilhadeiras" 2>/dev/null
zipalign -f -p 4 base.apk alinhado.apk
apksigner sign --ks chave.jks --ks-pass pass:empilhadeiras --min-sdk-version 26 --out checklist-empilhadeiras.apk alinhado.apk
apksigner verify --verbose checklist-empilhadeiras.apk | head -6
