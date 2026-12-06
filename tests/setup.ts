import '@testing-library/jest-dom';
import { vi } from 'vitest';

// JSDOM does not implement canvas contexts; stub getContext cleanly so WebGL fallback checks avoid stderr noise
HTMLCanvasElement.prototype.getContext = vi.fn(() => null);
