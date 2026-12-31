import { render, screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function MockSlider({ children }: PropsWithChildren) {
  return <div data-testid="mock-slider">{children}</div>;
}

describe('Slider', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.doUnmock('react-slick');
  });

  it('unwraps a double-wrapped CJS interop default export', async () => {
    vi.doMock('react-slick', () => ({
      default: { __esModule: true, default: MockSlider },
    }));

    const { default: Slider } = await import('./Slider');
    render(
      <Slider>
        <span>slide</span>
      </Slider>,
    );

    expect(screen.getByTestId('mock-slider')).toHaveTextContent('slide');
  });

  it('uses a standard default export directly', async () => {
    vi.doMock('react-slick', () => ({
      default: MockSlider,
    }));

    const { default: Slider } = await import('./Slider');
    render(
      <Slider>
        <span>slide</span>
      </Slider>,
    );

    expect(screen.getByTestId('mock-slider')).toHaveTextContent('slide');
  });

  it('resolves the real react-slick module to a component constructor', async () => {
    vi.doUnmock('react-slick');

    const { default: Slider } = await import('./Slider');

    expect(typeof Slider).toBe('function');
    expect(typeof Slider.prototype?.render).toBe('function');
  });
});
