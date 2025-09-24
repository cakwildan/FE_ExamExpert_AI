import React from 'react';
import { clsx } from 'clsx';

interface Column {
  key: string;
  header: string;
  render?: (value: any, row: any) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface TableProps {
  columns: Column[];
  data: any[];
  className?: string;
  emptyMessage?: string;
  onRowClick?: (row: any) => void;
  isLoading?: boolean;
}

const Table: React.FC<TableProps> = ({
  columns,
  data,
  className,
  emptyMessage = "No data available",
  onRowClick,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border-2 border-brutalist-black shadow-brutalist">
        <div className="flex items-center justify-center p-8">
          <svg className="animate-spin h-6 w-6 mr-3 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="font-medium text-gray-800">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('overflow-x-auto bg-white border-2 border-brutalist-black shadow-brutalist', className)}>
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((column) => (
              <th 
                key={column.key} 
                className={clsx(
                  'px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b-2 border-gray-200',
                  column.className
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr 
                key={rowIndex} 
                className={clsx(
                  "hover:bg-gray-50 transition-colors",
                  onRowClick && "cursor-pointer",
                  rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                )}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((column) => (
                  <td 
                    key={`${rowIndex}-${column.key}`}
                    className={clsx(
                      'px-6 py-4 text-sm text-gray-800 border-b border-gray-200',
                      column.className
                    )}
                  >
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td 
                colSpan={columns.length}
                className="px-6 py-8 text-center text-gray-500 border-b border-gray-200"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
