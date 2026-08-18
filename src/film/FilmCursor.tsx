/** 虚拟光标 + 点击波纹。纯 DOM,动画由 master timeline 驱动。 */
export function FilmCursor() {
  return (
    <>
      <div className="film-ripple" data-film-ripple aria-hidden="true" />
      <div className="film-cursor" data-film-cursor aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 26 26">
          <path
            d="M6.5 3.2 L19.8 12.4 L13.4 13.6 L16.6 20.4 L13.7 21.7 L10.5 14.9 L6.5 18.6 Z"
            fill="#27332E"
            stroke="#F7F3EC"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}
