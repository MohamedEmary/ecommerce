import { describe, expect, it, vi } from 'vitest';

const renderMock = vi.fn();
const createRootMock = vi.fn(() => ({ render: renderMock }));

vi.mock('react-dom/client', () => ({
  createRoot: createRootMock,
}));
vi.mock('./App.jsx', () => ({
  default: () => null,
}));

describe('main', () => {
  it('mounts App into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await import('./main.jsx');

    expect(createRootMock).toHaveBeenCalledWith(
      document.getElementById('root'),
    );
    expect(renderMock).toHaveBeenCalledTimes(1);
  });
});
