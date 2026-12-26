"""Records the shrine's own sound during a silent play session: hear.py name seconds [x,y x,y ...] -> Shots/name.wav. Nothing reaches the loudspeakers: the engine's main submix is shut before play starts, the shrine's submix is turned down 50 dB behind the point where it is recorded, and only for the recording the editor may play while it is in the background (otherwise the file is empty). All three are put back.
Sound keeps real time, so this is a session of its own; the storm repeats every 60 s of game time, which lines it up with film.py's pictures (game time 0 of the recording is written beside it)."""
import ctypes, json, math, os, sys, time; import ue, edpy, play, tele
from import_mesh import OT, SC, AC
MAIN = {'refPath': '/Engine/EngineSounds/Submixes/MasterSubmixDefault.MasterSubmixDefault'}; OUT = os.path.normpath(play.HERE + '/../Shots').replace('\\', '/')
def vol(db): return ue.call(OT, 'set_properties', dict(instance=MAIN, values=json.dumps(dict(OutputVolumeModulation=dict(Value=db)))))
def quiet(on):
    put = lambda i, **k: ue.call(OT, 'set_properties', dict(instance={'refPath': i}, values=json.dumps(k)))
    vol(-96.0 if on else 0.0); put('/Game/Shrine/Sound/SMX_Shrine.SMX_Shrine', OutputVolumeModulation=dict(Value=-50.0 if on else 0.0)); put('/Script/UnrealEd.Default__LevelEditorMiscSettings', bAllowBackgroundAudio=on)
def editor_in_front():
    u = ctypes.windll.user32; p = ctypes.c_ulong(); u.GetWindowThreadProcessId(u.GetForegroundWindow(), ctypes.byref(p)); return any(str(p.value) == l.split()[1] for l in os.popen('tasklist /fi "imagename eq UnrealEditor.exe" /nh').read().splitlines() if 'Unreal' in l)
def walker(a, pts, secs, t0, k0=.45):
    walk = lambda x, y: ue.call(OT, 'set_properties', dict(instance=a, values=json.dumps(dict(Walk=dict(X=x, Y=y, Z=0))))); k = 1
    while time.time() - t0 < secs:
        l = ue.call(AC, 'get_actor_transform', dict(actor=a))['location']
        if k < len(pts):
            dx, dy = pts[k][0] - l['x'], pts[k][1] - l['y']; n = math.hypot(dx, dy)
            if n < 45: k += 1; (walk(0, 0) if k == len(pts) else None); continue
            walk(k0 * dx / n, k0 * dy / n)
        time.sleep(.08)
    walk(0, 0)
def hear(name, secs, pts):
    if editor_in_front(): raise SystemExit('the editor is the window in front, not making any sound now')
    w = f'{OUT}/{name}.wav'
    try:
        play.stop(); quiet(True); play.start(3, sound=True); a = ue.call(SC, 'find_actors', dict(name='Traveller', tag='', collision_channels=[]))[0]
        if pts: d = (pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) if len(pts) > 1 else (-1, -.6); tele.tele(*pts[0], math.degrees(math.atan2(d[1], d[0])), 0 if pts[0][0] > 500 else 100)
        time.sleep(1.5); E = lambda s: open(ue.TMP + '/rec.py', 'w').write('import unreal\nw = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_game_world(); m = unreal.load_asset("/Game/Shrine/Sound/SMX_Shrine")\n' + s) and play.cmd(f'py "{ue.TMP}/rec.py"'.replace('\\', '/'))
        E(f'unreal.AudioMixerLibrary.start_recording_output(w, {secs + 5}, m); open(r"{ue.TMP}/rec.t", "w").write(str(unreal.GameplayStatics.get_time_seconds(w)))'); t0 = time.time(); walker(a, pts, secs, t0)
        E(f'unreal.AudioMixerLibrary.stop_recording_output(w, unreal.AudioRecordingExportType.WAV_FILE, "{name}", r"{OUT}", m)'); time.sleep(3)
    finally: play.stop(); quiet(False)
    print(w, os.path.exists(w) and os.path.getsize(w), 'game time at the start', open(ue.TMP + '/rec.t').read())
if __name__ == '__main__': hear(sys.argv[1], float(sys.argv[2]), [tuple(map(float, p.split(','))) for p in sys.argv[3:]])
