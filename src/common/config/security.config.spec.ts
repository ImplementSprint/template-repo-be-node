import { corsOptions } from './security.config.js';

describe('corsOptions', () => {
  it('allows request when origin is in whitelist', () => {
    const options = corsOptions('https://app.example.com');

    const originHandler = options.origin as (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean | string) => void,
    ) => void;

    const callback = jest.fn();
    originHandler('https://app.example.com', callback);

    expect(callback).toHaveBeenCalledWith(null, true);
  });

  it('rejects request when origin is not in whitelist', () => {
    const options = corsOptions('https://app.example.com');

    const originHandler = options.origin as (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean | string) => void,
    ) => void;

    const callback = jest.fn<
      void,
      [Error | null, boolean | string | undefined]
    >();
    originHandler('https://evil.example.com', callback);

    const errorArg = callback.mock.calls[0]?.[0];
    expect(errorArg).toBeInstanceOf(Error);
  });

  it('allows non-browser requests without origin header', () => {
    const options = corsOptions('https://app.example.com');

    const originHandler = options.origin as (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean | string) => void,
    ) => void;

    const callback = jest.fn();
    originHandler(undefined, callback);

    expect(callback).toHaveBeenCalledWith(null, true);
  });
});
