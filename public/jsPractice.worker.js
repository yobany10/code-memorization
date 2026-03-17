const serializeValue = (value, seen = new WeakSet()) => {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';

  const valueType = typeof value;

  if (valueType === 'string') return value;
  if (valueType === 'number' || valueType === 'boolean' || valueType === 'bigint') return String(value);
  if (valueType === 'function') return '[Function]';
  if (valueType === 'symbol') return value.toString();

  if (value instanceof Error) {
    return `${value.name}: ${value.message}`;
  }

  if (valueType === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);

    if (Array.isArray(value)) {
      return `[${value.map((item) => serializeValue(item, seen)).join(', ')}]`;
    }

    try {
      return JSON.stringify(value, (key, nestedValue) => {
        if (nestedValue && typeof nestedValue === 'object') {
          if (seen.has(nestedValue)) return '[Circular]';
          seen.add(nestedValue);
        }
        if (typeof nestedValue === 'function') return '[Function]';
        if (typeof nestedValue === 'symbol') return nestedValue.toString();
        return nestedValue;
      });
    } catch {
      return Object.prototype.toString.call(value);
    }
  }

  return String(value);
};

const workerScope = self;

const createConsoleProxy = (logs) => {
  const pushLog = (level, args) => {
    logs.push({
      level,
      text: args.map((arg) => serializeValue(arg)).join(' '),
    });
  };

  return {
    log: (...args) => pushLog('log', args),
    info: (...args) => pushLog('info', args),
    warn: (...args) => pushLog('warn', args),
    error: (...args) => pushLog('error', args),
  };
};

const runCode = (code, consoleProxy) => {
  const executor = new Function(
    'console',
    'code',
    `
"use strict";
const globalThis = undefined;
const self = undefined;
const window = undefined;
const document = undefined;
const fetch = undefined;
const XMLHttpRequest = undefined;
const WebSocket = undefined;
const Worker = undefined;
const SharedWorker = undefined;
const EventSource = undefined;
const navigator = undefined;
const location = undefined;
const importScripts = undefined;
const postMessage = undefined;
return eval(code);
`
  );

  return executor(consoleProxy, code);
};

workerScope.onmessage = (event) => {
  const { id, code } = event.data || {};
  const logs = [];

  if (typeof code !== 'string') {
    workerScope.postMessage({
      id,
      logs,
      hasResult: false,
      result: null,
      error: 'Code must be a string.',
    });
    return;
  }

  try {
    const result = runCode(code, createConsoleProxy(logs));
    workerScope.postMessage({
      id,
      logs,
      hasResult: result !== undefined,
      result: result === undefined ? null : serializeValue(result),
      error: null,
    });
  } catch (error) {
    workerScope.postMessage({
      id,
      logs,
      hasResult: false,
      result: null,
      error: error instanceof Error ? `${error.name}: ${error.message}` : serializeValue(error),
    });
  }
};