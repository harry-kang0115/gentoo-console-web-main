const IconCheckCircle = ({
  width = 25,
  height = 24,
  stroke = '#C0C0C0',
  fill = '#222222',
  title,
  ...props
}) => {
  const accessibleTitle =
    typeof title === 'string' && title.trim() ? title.trim() : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-hidden={accessibleTitle ? undefined : true}
      aria-label={accessibleTitle}
      {...props}
    >
      {accessibleTitle ? <title>{accessibleTitle}</title> : null}
      <circle
        cx="12"
        cy="12"
        r="10"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <path
        d="M8.5 12.5L11 15L16 10"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default IconCheckCircle;
