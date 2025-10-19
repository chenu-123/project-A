# pyscraperSettings.py

def init():
    global DEBUG, DBADR, DBPWD, DBUSR, DBNME, APIADR, APIPRT

    DEBUG = "devel"
    DBADR = "127.0.0.1"
    DBUSR = "root"
    DBPWD = "password"  # ← This is your correct password
    DBNME = "mentai"
    APIADR = "127.0.0.1"
    APIPRT = 8000

init()