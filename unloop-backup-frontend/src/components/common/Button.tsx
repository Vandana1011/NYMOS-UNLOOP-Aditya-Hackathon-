import type {ButtonHTMLAttributes, ReactNode} from 'react';
import {Link} from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

interface ActionButtonProps
  extends BaseButtonProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> {
  to?: undefined;
}

interface LinkButtonProps extends BaseButtonProps {
  to: string;
  onClick?: () => void;
  'aria-label'?: string;
}

export type ButtonProps = ActionButtonProps | LinkButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#681332] text-[#F8F4EE] border border-[#681332] hover:bg-[#4E0E26] hover:border-[#4E0E26]',
  secondary:
    'bg-transparent text-[#681332] border border-[#681332]/65 hover:bg-[#EED6DF]/40 hover:border-[#681332]',
  outline:
    'bg-transparent text-[#251C21] border border-[#E5D5DA] hover:border-[#681332]/50 hover:text-[#681332] hover:bg-[#FFFCF9]',
  text: 'bg-transparent text-[#251C21] border border-transparent hover:text-[#681332]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-1.5 text-[14px]',
  md: 'min-h-[44px] px-6 py-2.5 text-[15px]',
  lg: 'min-h-[46px] px-7 py-2.5 text-[15px]',
};

/**
 * Shared accessible button with calm, refined hover transitions and no heavy drop shadows.
 */
export function Button(props: ButtonProps) {
  const {variant = 'primary', size = 'md', children, className = ''} = props;

  const combinedClasses = [
    'inline-flex items-center justify-center gap-2 rounded-md font-body font-medium whitespace-nowrap shrink-0 cursor-pointer',
    'transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ].join(' ');

  if ('to' in props && props.to !== undefined) {
    return (
      <Link
        to={props.to}
        onClick={props.onClick}
        aria-label={props['aria-label']}
        className={combinedClasses}
      >
        {children}
      </Link>
    );
  }

  const {
    variant: _variant,
    size: _size,
    children: _children,
    className: _className,
    type = 'button',
    ...rest
  } = props;

  return (
    <button type={type} className={combinedClasses} {...rest}>
      {children}
    </button>
  );
}
