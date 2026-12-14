export function FormMessage({ children }: { children?: React.ReactNode }) {
  return children ? <p className="form-message" role="alert">{children}</p> : null;
}
