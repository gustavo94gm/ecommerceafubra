import { forwardRef } from 'react';
import { Table } from "@/components/ui/table";

export const TableWrapper = forwardRef(({ children }, ref) => {
  return (
    <div ref={ref} className="border rounded-md overflow-auto max-h-[800px]">
      <Table>
        {children}
      </Table>
    </div>
  );
});

TableWrapper.displayName = 'TableWrapper'; 