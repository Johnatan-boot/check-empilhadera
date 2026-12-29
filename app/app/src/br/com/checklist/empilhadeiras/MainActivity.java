package br.com.checklist.empilhadeiras;
import android.app.Activity;import android.content.*;import android.graphics.Color;import android.net.Uri;import android.os.*;import android.provider.MediaStore;import android.util.Base64;import android.view.*;import android.webkit.*;import java.io.*;import java.util.*;
public class MainActivity extends Activity{
 static final String CASA="appassets.androidplatform.net";static final String API="api.seudominio.com.br";static final int ARQ=1,SALVA=2;
 WebView w;ValueCallback<Uri[]> cb;Uri foto;byte[] dados;
 protected void onCreate(Bundle b){super.onCreate(b);
  File[] v=new File(getCacheDir(),"fotos").listFiles();if(v!=null)for(File f:v)if(System.currentTimeMillis()-f.lastModified()>3600000)f.delete();
  w=new WebView(this);w.setBackgroundColor(Color.WHITE);w.setOverScrollMode(View.OVER_SCROLL_NEVER);setContentView(w);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setDatabaseEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setSupportZoom(false);s.setUseWideViewPort(true);
  w.addJavascriptInterface(new Ponte(),"AppAndroid");
  w.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView x,WebResourceRequest r){Uri u=r.getUrl();String p=u.getPath();
    if(CASA.equals(u.getHost())&&p!=null&&p.length()>1){try{String t=p.endsWith(".html")?"text/html":p.endsWith(".js")?"text/javascript":p.endsWith(".woff2")?"font/woff2":"application/octet-stream";return new WebResourceResponse(t,t.startsWith("text")?"utf-8":null,getAssets().open(p.substring(1)));}catch(IOException e){}}
    if("https".equals(u.getScheme())&&API.equals(u.getHost()))return null;
    if("blob".equals(u.getScheme())||"data".equals(u.getScheme()))return null;
    return new WebResourceResponse("text/plain","utf-8",404,"Nada",new HashMap<String,String>(),new ByteArrayInputStream(new byte[0]));}
   public boolean shouldOverrideUrlLoading(WebView x,WebResourceRequest r){return !CASA.equals(r.getUrl().getHost());}});
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView x,ValueCallback<Uri[]> c,FileChooserParams q){if(cb!=null)cb.onReceiveValue(null);cb=c;foto=null;
    List<String> t=new ArrayList<String>();boolean img=false;if(q.getAcceptTypes()!=null)for(String a:q.getAcceptTypes())for(String z:a.split(",")){z=z.trim();if(z.contains("/")){t.add(z);if(z.startsWith("image"))img=true;}}
    Intent i=new Intent(Intent.ACTION_GET_CONTENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType(t.size()==1&&img?t.get(0):"*/*");if(img&&t.size()>1)i.putExtra(Intent.EXTRA_MIME_TYPES,t.toArray(new String[0]));
    Intent e=Intent.createChooser(i,img?"Tirar foto ou escolher arquivo":"Escolher arquivo");
    if(img){foto=Uri.parse("content://"+getPackageName()+".fotos/foto-"+System.currentTimeMillis()+".jpg");Intent k=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);k.putExtra(MediaStore.EXTRA_OUTPUT,foto);k.setClipData(ClipData.newRawUri("",foto));k.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);e.putExtra(Intent.EXTRA_INITIAL_INTENTS,new Intent[]{k});}
    try{startActivityForResult(e,ARQ);}catch(ActivityNotFoundException n){cb=null;return false;}return true;}});
  w.loadUrl("https://"+CASA+"/index.html");}
 protected void onActivityResult(int r,int c,Intent d){
  if(r==ARQ){ValueCallback<Uri[]> k=cb;cb=null;if(k==null)return;Uri u=c==RESULT_OK&&d!=null?d.getData():null;if(u==null&&c==RESULT_OK&&foto!=null&&Fotos.arq(this,foto).length()>0)u=foto;k.onReceiveValue(u==null?null:new Uri[]{u});}
  else if(r==SALVA){boolean ok=false;byte[] b=dados;dados=null;if(c==RESULT_OK&&d!=null&&d.getData()!=null&&b!=null){try{OutputStream o=getContentResolver().openOutputStream(d.getData());try{o.write(b);ok=true;}finally{o.close();}}catch(Exception e){ok=false;}}w.evaluateJavascript("window.appSalvou&&appSalvou("+ok+")",null);}}
 public void onBackPressed(){w.evaluateJavascript("!!(window.voltarApp&&voltarApp())",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))moveTaskToBack(true);}});}
 protected void onPause(){super.onPause();w.onPause();}
 protected void onResume(){super.onResume();w.onResume();}
 protected void onDestroy(){if(w!=null){((ViewGroup)w.getParent()).removeView(w);w.destroy();}super.onDestroy();}
 class Ponte{@JavascriptInterface public void salvar(final String nome,final String tipo,String b64){final byte[] b=Base64.decode(b64,Base64.DEFAULT);runOnUiThread(new Runnable(){public void run(){dados=b;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType(tipo);i.putExtra(Intent.EXTRA_TITLE,nome);try{startActivityForResult(i,SALVA);}catch(ActivityNotFoundException e){dados=null;w.evaluateJavascript("window.appSalvou&&appSalvou(false)",null);}}});}}
}
