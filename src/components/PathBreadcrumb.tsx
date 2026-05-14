interface Props {
  path: { id: string; title: string }[];
  onNavigate: (nodeId: string) => void;
}

export function PathBreadcrumb({ path, onNavigate }: Props) {
  if (path.length <= 1) return null;

  return (
    <div className="breadcrumb">
      {path.map((node, i) => (
        <span key={`${node.id}-${i}`} className="breadcrumb-item">
          {i > 0 && <span className="breadcrumb-separator">›</span>}
          <button
            className={`breadcrumb-link ${i === path.length - 1 ? "active" : ""}`}
            onClick={() => onNavigate(node.id)}
            disabled={i === path.length - 1}
          >
            {node.title}
          </button>
        </span>
      ))}
    </div>
  );
}
