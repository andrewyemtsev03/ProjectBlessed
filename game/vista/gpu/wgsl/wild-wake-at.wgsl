// The small waves of the open country (gpu/wild/wake.js): a square of N x N cells that goes along with the hero. A cell of the ground keeps its place in the picture however far the square has moved: its number modulo N, so nothing has to be copied
struct Wake{o:vec4i,/* the square's corner in cells, now and at the last step */k:vec4f,/* a cell in metres, speed of a wave in deep water squared (cells a step), how far between two steps this picture is, - */l:vec4f}// the ground's picture: corner, 1 / size
const N=512;
