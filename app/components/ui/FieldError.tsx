interface Props {
  error?: string;
}

export default function FieldError({ error }: Props) {
  return (
    <p 
      className={`absolute top-full left-0 mt-0.5 text-[10.5px] font-medium transition-opacity ${
        error ? "text-red-600 opacity-100" : "opacity-0"
      }`}
    >
      {error}
    </p>
  );
}
