let executionId = 0;

const createWorker = () => {
  const publicUrl = process.env.PUBLIC_URL || '';
  const workerUrl = `${publicUrl}/jsPractice.worker.js`;

  return new Worker(workerUrl);
};

export const executeJavaScript = (code, { timeoutMs = 1500 } = {}) => new Promise((resolve) => {
  const id = executionId += 1;
  let worker = null;
  let timer = null;
  let settled = false;

  const finish = (payload) => {
    if (settled) return;
    settled = true;
    if (timer !== null) {
      window.clearTimeout(timer);
    }
    if (worker) {
      worker.terminate();
    }
    resolve(payload);
  };

  try {
    worker = createWorker();

    worker.onmessage = (event) => {
      if (event.data?.id !== id) return;
      finish({
        logs: event.data.logs || [],
        result: event.data.hasResult ? event.data.result : null,
        error: event.data.error || null,
        timedOut: false,
      });
    };

    worker.onerror = (event) => {
      finish({
        logs: [],
        result: null,
        error: event.message || 'Execution failed.',
        timedOut: false,
      });
    };

    worker.onmessageerror = () => {
      finish({
        logs: [],
        result: null,
        error: 'The JavaScript runner returned an unreadable response.',
        timedOut: false,
      });
    };

    timer = window.setTimeout(() => {
      finish({
        logs: [],
        result: null,
        error: `Execution timed out after ${timeoutMs}ms.`,
        timedOut: true,
      });
    }, timeoutMs);

    worker.postMessage({ id, code });
  } catch (error) {
    finish({
      logs: [],
      result: null,
      error: error instanceof Error ? error.message : 'Unable to start the JavaScript runner.',
      timedOut: false,
    });
  }
});

export default executeJavaScript;