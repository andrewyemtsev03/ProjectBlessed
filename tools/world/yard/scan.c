// draws a height field the way the game's camera sees it: column by column, from the back to the front, nearer rows over farther ones
// H: heights in metres, w by n rows (one row = one pixel of ground depth). KH: pixels per metre of height. O: which row every pixel shows, T: 0 top, 1 side
void scan(const float*H,int w,int n,int h,int y0,float KH,float low,int*O,unsigned char*T,float*P){
  #pragma omp parallel for schedule(static)
  for(int x=0;x<w;x++)for(int v=0;v<n;v++){float a=H[v*w+x],b=v+1<n?H[(v+1)*w+x]:low;int t=(int)(y0+v-KH*a+.5f),e=(int)(y0+v+1-KH*(b<a?b:a)+.5f);if(e<t+1)e=t+1;for(int y=t<0?0:t;y<e&&y<h;y++){int k=y*w+x;O[k]=v*w+x;T[k]=y>t+0?1:0;float q=a-(y-t)/KH;P[k]=y>t?q:a;}}
}
