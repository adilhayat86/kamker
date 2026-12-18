// Meta rejects template parameters that contain new lines, tabs or more than
// four consecutive spaces (error 132018), so multi-line alert bodies are
// flattened into one line with " | " between the original lines.
const TEMPLATE_PARAMETER_MAX_LENGTH = 1000;

export function toTemplateParameterText(value: string) {
  const flattened = value
    .split(/[\r\n]+/)
    .map((line) => line.replace(/[\t ]+/g, " ").trim())
    .filter(Boolean)
    .join(" | ");

  return flattened.length > TEMPLATE_PARAMETER_MAX_LENGTH
    ? `${flattened.slice(0, TEMPLATE_PARAMETER_MAX_LENGTH - 1).trimEnd()}…`
    : flattened;
}
