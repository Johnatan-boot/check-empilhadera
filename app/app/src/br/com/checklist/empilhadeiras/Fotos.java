package br.com.checklist.empilhadeiras;
import android.content.*;import android.database.*;import android.net.Uri;import android.os.ParcelFileDescriptor;import android.provider.OpenableColumns;import java.io.*;
/** Entrega a foto temporaria da camera, guardada so na pasta privada do aplicativo. */
public class Fotos extends ContentProvider{
 static File arq(Context c,Uri u){File d=new File(c.getCacheDir(),"fotos");d.mkdirs();return new File(d,new File(u.getLastPathSegment()).getName());}
 public boolean onCreate(){return true;}
 public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{return ParcelFileDescriptor.open(arq(getContext(),u),ParcelFileDescriptor.parseMode(m));}
 public Cursor query(Uri u,String[] p,String s,String[] a,String o){if(p==null)p=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};MatrixCursor c=new MatrixCursor(p);File f=arq(getContext(),u);Object[] v=new Object[p.length];for(int i=0;i<p.length;i++)v[i]=OpenableColumns.DISPLAY_NAME.equals(p[i])?f.getName():OpenableColumns.SIZE.equals(p[i])?(Object)Long.valueOf(f.length()):null;c.addRow(v);return c;}
 public String getType(Uri u){return "image/jpeg";}
 public Uri insert(Uri u,ContentValues v){return null;}public int delete(Uri u,String s,String[] a){return 0;}public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
