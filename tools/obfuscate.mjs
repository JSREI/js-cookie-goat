/**
 * 靶场代码混淆器。
 *
 * 与 jQuery Hook Goat 的构建工具同源，目标不是"防破解"，而是还原真实逆向场景：
 *  - 字符串常量替换成 String.fromCodePoint(...)，无法直接搜索 cookie 名或密钥；
 *  - 变量名重命名；
 *  - 注释移除。
 *
 * 可选的 noise 由 build 阶段另行拼接，这里只处理真实逻辑。
 */

import {parse} from '@babel/parser';
import _generate from '@babel/generator';
import _traverse from '@babel/traverse';
import * as t from '@babel/types';

const generate = _generate.default || _generate;
const traverse = _traverse.default || _traverse;

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

const KEEP_NAMES = new Set([
    'window',
    'document',
    'globalThis',
    'CryptoJS',
    'String',
    'Number',
    'JSON',
    'Math',
    'Date',
    'Object',
    'Array',
    'Reflect',
    'Proxy',
    'console',
    'btoa',
    'atob',
    'eval',
    'setTimeout',
    'clearTimeout',
    'setInterval',
    'Promise',
    'Error',
    'encodeURIComponent',
    'decodeURIComponent',
    'cookieStore',
    'top',
    'parent',
]);

function randomName(random) {
    let name = 'v_';
    for (let i = 0; i < 8; i++) {
        name += LETTERS[Math.floor(random() * LETTERS.length)];
    }
    return name;
}

function createRandom(seed) {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    let state = hash >>> 0 || 0x9e3779b9;
    return function () {
        state ^= state << 13;
        state >>>= 0;
        state ^= state >>> 17;
        state ^= state << 5;
        state >>>= 0;
        return state / 0x100000000;
    };
}

function isReplaceableString(path) {
    const parent = path.parent;
    if (!parent) {
        return false;
    }
    if (t.isObjectProperty(parent) && parent.key === path.node && !parent.computed) {
        return false;
    }
    if (t.isObjectMethod(parent) && parent.key === path.node && !parent.computed) {
        return false;
    }
    if (t.isClassProperty(parent) && parent.key === path.node && !parent.computed) {
        return false;
    }
    if (t.isImportDeclaration(parent) || t.isExportDeclaration(parent)) {
        return false;
    }
    return true;
}

function stringLiteralToCodePoint(value) {
    const codePoints = Array.from(value, char => char.codePointAt(0));
    return t.callExpression(
        t.memberExpression(t.identifier('String'), t.identifier('fromCodePoint')),
        codePoints.map(codePoint => t.numericLiteral(codePoint))
    );
}

/**
 * @param {string} source 原始源码
 * @param {string} seed 用于复现构建结果的种子（一般用靶场目录名）
 * @returns {string}
 */
export function obfuscate(source, seed) {
    const random = createRandom(seed);
    const ast = parse(source, {
        sourceType: 'script',
        allowReturnOutsideFunction: false,
    });

    traverse(ast, {
        StringLiteral(path) {
            if (!isReplaceableString(path)) {
                return;
            }
            path.replaceWith(stringLiteralToCodePoint(path.node.value));
        },
    });

    traverse(ast, {
        VariableDeclarator(path) {
            const id = path.node.id;
            if (!t.isIdentifier(id) || KEEP_NAMES.has(id.name)) {
                return;
            }
            path.scope.rename(id.name, randomName(random));
        },
        FunctionDeclaration(path) {
            const id = path.node.id;
            if (!id || KEEP_NAMES.has(id.name)) {
                return;
            }
            path.scope.rename(id.name, randomName(random));
        },
    });

    return generate(ast, {
        comments: false,
        compact: false,
        minified: false,
        retainLines: false,
        jsescOption: {
            minimal: true,
        },
    }).code;
}
