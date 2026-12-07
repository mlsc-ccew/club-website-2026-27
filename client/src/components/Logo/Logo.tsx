import logoMlsc from '../../assets/logo-mlsc.png';
import './Logo.css';

interface LogoProps {
  className?: string;
}

const LOGO_DESCRIPTION =
  'MLSC - Microsoft Learn Student Club, Cummins College of Engineering for Women';

export function Logo({ className }: LogoProps) {
  const classes = className ? `xp-mlsc-logo ${className}` : 'xp-mlsc-logo';

  return (
    <img
      src={logoMlsc}
      alt={LOGO_DESCRIPTION}
      title={LOGO_DESCRIPTION}
      width={570}
      height={615}
      className={classes}
      draggable={false}
    />
  );
}
