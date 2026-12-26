"""fast.py on|off : lets the editor work at full speed while it is in the background (session setting; always switch it off again)"""
import sys, play; play.throttle(sys.argv[1] == 'off'); print('fast', sys.argv[1])
