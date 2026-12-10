"""Números a palabras en castellano (para que la voz los lea bien): 152.728,72 → ciento cincuenta y dos mil setecientos veintiocho con setenta y dos."""
import re
U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split()
D = {3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa'}
C = {1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos'}

def _cien(n):
    if n < 30: return U[n]
    if n < 100: return D[n // 10] + ('' if n % 10 == 0 else ' y ' + U[n % 10])
    if n == 100: return 'cien'
    return C[n // 100] + ('' if n % 100 == 0 else ' ' + _cien(n % 100))

def _apocope(s):
    if s.endswith('veintiuno'): return s[:-3] + 'ún'
    if s.endswith('uno'): return s[:-1]
    return s

def entero(n):
    if n < 1000: return _cien(n)
    if n < 1_000_000:
        m, r = divmod(n, 1000)
        pre = 'mil' if m == 1 else _apocope(_cien(m)) + ' mil'
        return pre + ('' if r == 0 else ' ' + _cien(r))
    m, r = divmod(n, 1_000_000)
    pre = 'un millón' if m == 1 else _apocope(entero(m)) + ' millones'
    return pre + ('' if r == 0 else ' ' + entero(r))

def numero(s):
    """s en formato argentino: 152.728,72 · 3% · 10"""
    s = s.strip()
    if ',' in s:
        e, d = s.split(',', 1)
        e = int(e.replace('.', '') or 0)
        dd = d.lstrip('0')
        dec = ('cero ' * (len(d) - len(dd))) + (entero(int(dd)) if dd else 'cero')
        return f'{entero(e)} con {dec}'
    return entero(int(s.replace('.', '')))

def texto(t):
    t = re.sub(r'(\d[\d.]*(?:,\d+)?)\s*%', lambda m: numero(m.group(1)) + ' por ciento', t)
    t = re.sub(r'\d[\d.]*(?:,\d+)?', lambda m: numero(m.group(0).rstrip('.')) + ('.' if m.group(0).endswith('.') else ''), t)
    return t

if __name__ == '__main__':
    for x in ['152.728,72', '30.032,69', '10%', '3%', '1.000', '21.500', '126.560', '2.000', '0,05', '101']: print(x, '→', texto(x))
