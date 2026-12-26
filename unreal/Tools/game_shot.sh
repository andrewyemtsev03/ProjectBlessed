# game_shot.sh [res] : three pictures from the game camera: start, bridge, landing (figure put there)
P=.venv/Scripts/python.exe; export PYTHONIOENCODING=utf8 OPENBLAS_NUM_THREADS=2; L=../Vista/Saved/Looks; R=${1:-1920x1080}
$P play.py start; $P tele.py 816 408 -120 0; $P play.py shot -w 3 -r $R Game >/dev/null; cp $L/game.png $L/g_start.png; $P tele.py 60 30 -150; $P play.py shot -w 4 -r $R Game >/dev/null; cp $L/game.png $L/g_bridge.png; $P tele.py -620 -330 -150; $P play.py shot -w 4 -r $R Game >/dev/null; cp $L/game.png $L/g_landing.png; ls -la $L/g_*.png
