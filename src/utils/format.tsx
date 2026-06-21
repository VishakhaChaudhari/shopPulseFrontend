

/**
 * Parses a plain text description containing basic markdown-like markup
 * (e.g. **bold**, *italic*, ***bold italic***, and * or - list items)
 * and returns it as structured React elements.
 */
export const renderFormattedDescription = (text: string) => {
  if (!text) return null;

  const lines = text.split("\n");

  return lines.map((line, index) => {
    let currentLine = line.trim();
    if (!currentLine) return <br key={index} />;

    // Check if it's a list item starting with '* ' or '- '
    const isListItem = currentLine.startsWith("* ") || currentLine.startsWith("- ");
    if (isListItem) {
      currentLine = currentLine.substring(2).trim();
    }

    // Parse bold and italic markdown tags in the text
    const regex = /(\*\*\*.*?\*\*\*|\*\*.*?\*\*|\*.*?\*)/g;
    const splitParts = currentLine.split(regex);

    const parsedLine = splitParts.map((part, i) => {
      if (part.startsWith("***") && part.endsWith("***")) {
        return (
          <strong key={i}>
            <em>{part.slice(3, -3)}</em>
          </strong>
        );
      }
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return part;
    });

    if (isListItem) {
      return (
        <li key={index} style={{ marginLeft: "1.5rem", listStyleType: "disc", marginBottom: "0.25rem" }}>
          {parsedLine}
        </li>
      );
    }

    return (
      <p key={index} style={{ marginBottom: "0.5rem" }}>
        {parsedLine}
      </p>
    );
  });
};
