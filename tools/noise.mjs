/**
 * 生成用于混淆视听的死代码。
 *
 * 约束：
 *  1. 必须可以在浏览器中安全执行，不能抛异常；
 *  2. 不能和靶场真实逻辑产生任何交互（不碰 document.cookie，选择器都指向不存在的元素）；
 *  3. 通过固定 seed 生成，保证每次构建产物一致，方便 diff。
 *
 * 与 jQuery Hook Goat 的干扰代码风格一致，但这里额外加入了看起来像
 * "设置 cookie / 读取 cookie / 同步存储"的假块——它们在空对象或不存在元素上执行，
 * 只用来诱导逆向者误以为找到了真实的 cookie 生成点。
 */

function createRandom(seed) {
    let state = seed >>> 0 || 0x9e3779b9;
    return function () {
        state ^= state << 13;
        state >>>= 0;
        state ^= state >>> 17;
        state ^= state << 5;
        state >>>= 0;
        return state / 0x100000000;
    };
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const CLASS_PREFIXES = ['x', 'goat', 'wrap', 'node', 'cell', 'block', 'frag', 'unit'];
const DATA_KEYS = ['data-k', 'data-t', 'data-c', 'data-id', 'data-tag'];
const DATA_VALUES = ['pending', 'done', 'cache', 'tmp', 'ready', 'idle'];

class NoiseBuilder {
    constructor(seed) {
        this.random = createRandom(seed);
        this.snippets = [];
    }

    randomString(length, alphabet = LETTERS) {
        let result = '';
        for (let i = 0; i < length; i++) {
            result += alphabet[Math.floor(this.random() * alphabet.length)];
        }
        return result;
    }

    randomId() {
        return this.randomString(4) + this.randomString(3, '0123456789');
    }

    pick(array) {
        return array[Math.floor(this.random() * array.length)];
    }

    arithmeticBlock() {
        const n = Math.floor(this.random() * 100000);
        return `    (function () {
        var a${n} = 0, b${n} = 0, c${n} = 0;
        for (var j = 0; j < 10; j++) {
            a${n} += (b${n} += (c${n} += j)) - j;
            b${n} -= (c${n} -= (a${n} -= j)) + j;
            c${n} += (a${n} += (b${n} += j)) - j;
            if (a${n} == b${n} && b${n} == c${n}) {
                a${n} = b${n} = c${n} = 0;
            }
        }
    })();`;
    }

    /*
     * 关键干扰块：看起来在写 cookie，实际写的是一个普通对象。
     * 逆向者如果只看"字符串里有没有 cookie"，会在这里停很久。
     */
    fakeCookieStoreBlock() {
        const n = this.randomString(5);
        const names = ['__utma', 'Hm_lvt_' + this.randomString(6), 'sess_' + this.randomString(4), 'uid', '_ga'];
        const attrs = ['Path=/', 'Domain=' + this.randomString(4) + '.xn', 'Max-Age=86400', 'SameSite=Lax'];
        return `    (function () {
        var v_${n} = { cookie: '' };
        v_${n}.cookie = '${this.pick(names)}=' + Math.floor(Math.random() * 1e9) + '; ${this.pick(attrs)}';
        var v_${n}_r = v_${n}.cookie;
        var v_${n}_map = {};
        v_${n}_r.split(';').forEach(function (x) {
            var parts = x.split('=');
            v_${n}_map[parts[0]] = parts[1] || '';
        });
        if (Object.keys(v_${n}_map).length > 3) {
            window['${'cache_' + this.randomString(5)}'] = v_${n}_map;
        }
    })();`;
    }

    /*
     * 看起来在读取 cookie 做指纹，其实读的是 map / 常量。
     */
    fakeFingerprintBlock() {
        const n = this.randomString(5);
        return `    (function () {
        var v_${n} = { '${this.pick(['__dfp', 'tk', 'sig', 'fp'])}': '${this.randomString(12)}' };
        var v_${n}_s = [];
        for (var k in v_${n}) {
            v_${n}_s.push(k + '=' + v_${n}[k]);
        }
        var v_${n}_str = v_${n}_s.join('; ');
        if (v_${n}_str.length > 64) {
            v_${n}_str = v_${n}_str.substring(0, 64);
        }
    })();`;
    }

    domNoopBlock() {
        const id = this.randomId();
        const cls = this.pick(CLASS_PREFIXES) + this.randomString(5) + this.pick(['', '-item', '-box', '-cell']);
        const dataKey = this.pick(DATA_KEYS);
        const valueA = this.pick(DATA_VALUES);
        const valueB = this.pick(DATA_VALUES);
        return `    (function () {
        var v_${id} = { '${dataKey}': '${valueA}' };
        v_${id}.__proto__ = null;
        v_${id}['${dataKey}'] = '${valueB}';
        var v_${id}_cls = '${cls}';
        if (v_${id}_cls.indexOf('item') !== -1) {
            v_${id}_cls = v_${id}_cls.slice(0, -4);
        }
        window['${'noop_' + id}'] = v_${id}_cls.length;
    })();`;
    }

    fakeEventBlock() {
        const n = this.randomString(4);
        const event = this.pick(['click', 'change', 'keyup', 'focus', 'blur', 'mouseover']);
        return `    (function () {
        var v_${n} = 0;
        var v_${n}_add = document.addEventListener || function () {};
        v_${n}_add.call(document, '${event}', function () {
            v_${n} += 1;
        }, false);
    })();`;
    }

    fakeComputeBlock() {
        const name = 'fn_' + this.randomString(6);
        const key = this.randomString(5);
        return `    (function () {
        function ${name}(input) {
            var out = '';
            for (var i = 0; i < input.length; i++) {
                out += String.fromCharCode(input.charCodeAt(i) + 1);
            }
            return out;
        }
        var probe = ${name}('${key}');
        if (probe.length > 64) {
            window['${'noop_' + this.randomString(4)}'] = probe;
        }
    })();`;
    }

    build(blockCount) {
        for (let i = 0; i < blockCount; i++) {
            const roll = this.random();
            if (roll < 0.35) {
                this.snippets.push(this.arithmeticBlock());
            } else if (roll < 0.60) {
                this.snippets.push(this.fakeCookieStoreBlock());
            } else if (roll < 0.75) {
                this.snippets.push(this.fakeFingerprintBlock());
            } else if (roll < 0.87) {
                this.snippets.push(this.domNoopBlock());
            } else if (roll < 0.95) {
                this.snippets.push(this.fakeEventBlock());
            } else {
                this.snippets.push(this.fakeComputeBlock());
            }
        }
        return this.snippets.join('\n\n');
    }
}

/**
 * @param {string} seed 用于复现构建结果的种子（一般用靶场目录名）
 * @param {number} blockCount 死代码块数量
 * @returns {string}
 */
export function generateNoise(seed, blockCount = 240) {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return new NoiseBuilder(hash).build(blockCount);
}
