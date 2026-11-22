import type { ReactNode } from 'react';

interface Coluna<T> {
  titulo: string;
  campo: keyof T;
  // Usada quando o valor precisa de formatação, como um Badge
  render?: (item: T) => ReactNode;
}

interface TableProps<T> {
  columns: Coluna<T>[];
  data: T[];
  renderActions?: (item: T) => ReactNode;
}

export default function Table<T extends { id: number }>({ columns, data, renderActions }: TableProps<T>) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((coluna) => (
              <th key={String(coluna.campo)}>{coluna.titulo}</th>
            ))}
            {renderActions && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              {columns.map((coluna) => (
                <td key={String(coluna.campo)}>
                  {coluna.render ? coluna.render(item) : String(item[coluna.campo])}
                </td>
              ))}
              {renderActions && <td>{renderActions(item)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
