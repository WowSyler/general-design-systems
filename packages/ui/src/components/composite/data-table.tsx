"use client";
/**
 * DataTable — Generic <T> tipli birleşik veri tablosu (Faz 3).
 * Eski DataTable (sade shadcn tablo), DataTableAdvanced (sıralama, seçim,
 * yoğunluk, zebra, yapışkan başlık) ve ResponsiveTable (mobilde kart
 * görünümü) tek bileşende birleşti. Tüm özellikler opt-in'dir:
 *  - variant="simple" (varsayılan): shadcn Table primitifleri görünümü.
 *    variant="advanced": çerçeveli, yoğunluk/zebra/yapışkan başlıklı görünüm.
 *  - Sıralama: column.sortable + sort/defaultSort/onSortChange (asc → desc → yok).
 *  - Satır seçimi: selectable + selectedKeys/defaultSelectedKeys/onSelectionChange,
 *    opsiyonel bulkActions ile BulkActionBar.
 *  - Sayfalama: pageSize + page/defaultPage/onPageChange (1 tabanlı).
 *  - Kolon görünürlüğü: columnVisibility/defaultColumnVisibility/
 *    onColumnVisibilityChange, columnToggle ile ColumnToggle seçicisi.
 *  - mobileLayout="cards": mobilde (<md) her satır kart olarak listelenir.
 *  - loading (skeleton) ve emptyState durumları.
 * TanStack gibi ek bağımlılık gerektirmez.
 */
import * as React from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { dataTableMessages } from "@/lib/dict/dataTable";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BulkActionBar,
  type BulkActionBarAction,
} from "@/components/composite/bulk-action-bar";
import {
  ColumnToggle,
  type ColumnToggleVisibility,
} from "@/components/composite/column-toggle";

export type DataTableAlign = "left" | "center" | "right";
export type DataTableDensity = "compact" | "comfortable";
export type DataTableSortDirection = "asc" | "desc";
export type DataTableVariant = "simple" | "advanced";
export type DataTableMobileLayout = "table" | "cards";

export interface DataTableSort {
  key: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<T> {
  /** Benzersiz kolon anahtarı (sort/görünürlük state'i ile eşleşir). */
  key: string;
  header: React.ReactNode;
  /** Hücre değerini üretir; cell verilmediyse render için de kullanılır. */
  accessor?: (row: T) => React.ReactNode;
  /** Özel hücre render'ı (accessor'ı ezer). Hiçbiri yoksa row[key] okunur. */
  cell?: (row: T) => React.ReactNode;
  /** Başlığın tıklanabilir sıralama başlığı olmasını sağlar. */
  sortable?: boolean;
  /** Sıralama için karşılaştırma değeri (yoksa accessor, o da yoksa row[key]). */
  sortAccessor?: (row: T) => string | number;
  align?: DataTableAlign;
  /** Piksel (number) veya CSS genişlik değeri. */
  width?: number | string;
  headerClassName?: string;
  /**
   * Hücre sınıfı. variant="simple"de başlık hücresine de uygulanır
   * (eski DataTable/ResponsiveTable davranışı); "advanced"da yalnızca td.
   */
  className?: string;
  /** mobileLayout="cards" iken mobil kartta bu kolonu gizle. */
  hideOnMobile?: boolean;
  /** false ise kolon görünürlük seçicisinde kilitli (gizlenemez). */
  hideable?: boolean;
  /** Kolon seçicisindeki etiket (header string değilse gerekir). */
  toggleLabel?: string;
}

export interface DataTableLabels {
  empty?: React.ReactNode;
  selectAll?: string;
  selectRow?: string;
  previousPage?: string;
  nextPage?: string;
  pageStatus?: (page: number, pageCount: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;

  /** Görünüm: "simple" (shadcn Table) veya "advanced" (çerçeveli, yoğunluklu). */
  variant?: DataTableVariant;
  /** "cards": mobilde (<768px) satırları kart olarak gösterir. */
  mobileLayout?: DataTableMobileLayout;
  /** Mobil kartta başlık olarak kullanılacak kolon (varsayılan ilk kolon). */
  primaryColumn?: string;

  /** Kontrollü sıralama durumu (null: sıralama yok). */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** true iken client-side sıralama yapılmaz (veri dışarıdan sıralı gelir). */
  manualSort?: boolean;

  /** Satır seçim sütununu etkinleştirir. */
  selectable?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Seçim varken beliren toplu işlem çubuğu aksiyonları. */
  bulkActions?: BulkActionBarAction[];

  /** Verilirse client-side sayfalama yapılır ve sayfa gezgini gösterilir. */
  pageSize?: number;
  /** Kontrollü aktif sayfa (1 tabanlı). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;

  /** Kolon görünürlüğü (key → false gizler). */
  columnVisibility?: ColumnToggleVisibility;
  defaultColumnVisibility?: ColumnToggleVisibility;
  onColumnVisibilityChange?: (visibility: ColumnToggleVisibility) => void;
  /** Tablonun üstünde ColumnToggle seçicisini gösterir. */
  columnToggle?: boolean;
  /** Araç çubuğunun solunda gösterilecek içerik (başlık, filtre). */
  toolbar?: React.ReactNode;

  /** variant="advanced" — hücre yoğunluğu. */
  density?: DataTableDensity;
  /** variant="advanced" — alternatif satır arka planı. */
  zebra?: boolean;
  /** variant="advanced" — başlık satırını kaydırırken yapışkan tutar. */
  stickyHeader?: boolean;
  /** variant="advanced" — dikey kaydırma için maksimum yükseklik. */
  maxHeight?: number | string;
  /** variant="advanced" — çerçeve + yuvarlak köşeler. Varsayılan true. */
  bordered?: boolean;

  onRowClick?: (row: T) => void;

  loading?: boolean;
  /** Skeleton satır sayısı. Varsayılan: simple 3, advanced 4. */
  loadingRows?: number;
  emptyState?: React.ReactNode;
  caption?: React.ReactNode;
  labels?: DataTableLabels;
  className?: string;
  "aria-label"?: string;
}

const alignClasses: Record<DataTableAlign, string> = {
  left: "text-start",
  center: "text-center",
  right: "text-end",
};

const cellPadding: Record<DataTableDensity, string> = {
  compact: "px-3 py-1.5",
  comfortable: "px-4 py-3",
};

const headHeight: Record<DataTableDensity, string> = {
  compact: "h-9",
  comfortable: "h-11",
};

function readKey<T>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

function renderCellValue<T>(column: DataTableColumn<T>, row: T): React.ReactNode {
  if (column.cell) return column.cell(row);
  if (column.accessor) return column.accessor(row);
  return readKey(row, column.key) as React.ReactNode;
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a ?? "").localeCompare(String(b ?? ""), "tr", {
    numeric: true,
    sensitivity: "base",
  });
}

function DataTableSortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: DataTableSortDirection;
}) {
  if (!active) {
    return (
      <ChevronsUpDown
        className="size-3.5 shrink-0 opacity-40 transition-opacity"
        aria-hidden="true"
      />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />
  ) : (
    <ArrowDown className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />
  );
}

function DataTableInner<T>(
  {
    columns: allColumns,
    data,
    rowKey,
    variant = "simple",
    mobileLayout = "table",
    primaryColumn,
    sort,
    defaultSort = null,
    onSortChange,
    manualSort = false,
    selectable = false,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    bulkActions,
    pageSize,
    page,
    defaultPage = 1,
    onPageChange,
    columnVisibility,
    defaultColumnVisibility,
    onColumnVisibilityChange,
    columnToggle = false,
    toolbar,
    density = "comfortable",
    zebra = false,
    stickyHeader = false,
    maxHeight,
    bordered = true,
    onRowClick,
    loading = false,
    loadingRows,
    emptyState,
    caption,
    labels: labelsProp,
    className,
    "aria-label": ariaLabelProp,
  }: DataTableProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const m = useDsMessagesFor({ dataTable: dataTableMessages });
  const { label: defaultTableLabel, ...dictLabels } = m.dataTable;
  const labels: Required<DataTableLabels> = { ...dictLabels, ...labelsProp } as Required<DataTableLabels>;
  const isAdvanced = variant === "advanced";
  const isMobile = useIsMobile();
  const asCards = mobileLayout === "cards" && isMobile;
  const skeletonCount = loadingRows ?? (isAdvanced ? 4 : 3);
  const clickable = Boolean(onRowClick);

  // ------------------------------ Kolon görünürlüğü ------------------------------
  const [visibility, setVisibility] = useControllableState<ColumnToggleVisibility>({
    value: columnVisibility,
    defaultValue: defaultColumnVisibility ?? {},
    onValueChange: onColumnVisibilityChange,
  });
  const columns = React.useMemo(
    () => allColumns.filter((c) => visibility[c.key] !== false),
    [allColumns, visibility]
  );

  // ---------------------------------- Sıralama ----------------------------------
  const [sortState, setSortState] = useControllableState<DataTableSort | null>({
    value: sort,
    defaultValue: defaultSort,
    onValueChange: onSortChange,
  });

  const handleSort = (column: DataTableColumn<T>) => {
    if (!column.sortable) return;
    let next: DataTableSort | null;
    if (!sortState || sortState.key !== column.key) {
      next = { key: column.key, direction: "asc" };
    } else if (sortState.direction === "asc") {
      next = { key: column.key, direction: "desc" };
    } else {
      next = null;
    }
    setSortState(next);
  };

  const sortedData = React.useMemo(() => {
    if (manualSort || !sortState) return data;
    const column = allColumns.find((c) => c.key === sortState.key);
    if (!column) return data;
    const getValue: (row: T) => unknown =
      column.sortAccessor ?? column.accessor ?? ((row: T) => readKey(row, column.key));
    const factor = sortState.direction === "asc" ? 1 : -1;
    return [...data].sort((a, b) => factor * compareValues(getValue(a), getValue(b)));
  }, [data, allColumns, sortState, manualSort]);

  // --------------------------------- Sayfalama ---------------------------------
  const paginated = pageSize !== undefined && pageSize > 0;
  const pageCount = paginated ? Math.max(1, Math.ceil(sortedData.length / pageSize)) : 1;
  const [pageState, setPageState] = useControllableState<number>({
    value: page,
    defaultValue: defaultPage,
    onValueChange: onPageChange,
  });
  const currentPage = Math.min(Math.max(1, pageState), pageCount);
  const rows = React.useMemo(
    () =>
      paginated
        ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
        : sortedData,
    [paginated, sortedData, currentPage, pageSize]
  );

  // ----------------------------------- Seçim -----------------------------------
  const [selectedState, setSelectedState] = useControllableState<string[]>({
    value: selectedKeys,
    defaultValue: defaultSelectedKeys ?? [],
    onValueChange: onSelectionChange,
  });
  const selectedSet = React.useMemo(() => new Set(selectedState), [selectedState]);

  const visibleKeys = React.useMemo(() => rows.map(rowKey), [rows, rowKey]);
  const selectedVisibleCount = visibleKeys.filter((k) => selectedSet.has(k)).length;
  const allSelected = visibleKeys.length > 0 && selectedVisibleCount === visibleKeys.length;
  const someSelected = selectedVisibleCount > 0 && !allSelected;
  const headerChecked: boolean | "indeterminate" = allSelected
    ? true
    : someSelected
      ? "indeterminate"
      : false;

  const toggleAll = (checked: boolean) => {
    if (checked) {
      const union = new Set(selectedState);
      visibleKeys.forEach((k) => union.add(k));
      setSelectedState(Array.from(union));
    } else {
      const visibleSet = new Set(visibleKeys);
      setSelectedState(selectedState.filter((k) => !visibleSet.has(k)));
    }
  };

  const toggleRow = (key: string) => {
    if (selectedSet.has(key)) {
      setSelectedState(selectedState.filter((k) => k !== key));
    } else {
      setSelectedState([...selectedState, key]);
    }
  };

  const isEmpty = !loading && sortedData.length === 0;
  const totalCols = columns.length + (selectable ? 1 : 0);
  const emptyNode = emptyState ?? (
    <span className="text-sm text-muted-foreground">{labels.empty}</span>
  );

  const rowKeyDown = (row: T, withSpace = false) =>
    clickable
      ? (event: React.KeyboardEvent<HTMLElement>) => {
          if (event.key === "Enter" || (withSpace && event.key === " ")) {
            event.preventDefault();
            onRowClick?.(row);
          }
        }
      : undefined;

  const ariaSort = (column: DataTableColumn<T>) => {
    if (!column.sortable) return undefined;
    if (sortState?.key !== column.key) return "none" as const;
    return sortState.direction === "asc" ? ("ascending" as const) : ("descending" as const);
  };

  const renderHeaderContent = (column: DataTableColumn<T>) => {
    if (!column.sortable) return column.header;
    const isActive = sortState?.key === column.key;
    const align = column.align ?? "left";
    return (
      <button
        type="button"
        onClick={() => handleSort(column)}
        className={cn(
          "-mx-1 inline-flex items-center gap-1.5 rounded px-1 touch-hitbox py-0.5 font-medium transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive && "text-foreground",
          align === "right" && "flex-row-reverse",
          align === "center" && "mx-auto"
        )}
      >
        <span>{column.header}</span>
        <DataTableSortIcon active={isActive} direction={sortState?.direction ?? "asc"} />
      </button>
    );
  };

  // ---------------------------------- Gövdeler ----------------------------------
  let body: React.ReactNode;

  if (asCards) {
    const primaryKey = primaryColumn ?? columns[0]?.key;
    const primaryCol = columns.find((c) => c.key === primaryKey);
    const detailCols = columns.filter((c) => c.key !== primaryKey && !c.hideOnMobile);

    body = (
      <>
        {loading
          ? Array.from({ length: skeletonCount }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <Skeleton className="mb-3 h-5 w-2/3" />
                <div className="space-y-2.5">
                  {detailCols.map((column) => (
                    <div key={column.key} className="flex items-center justify-between gap-4">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              </div>
            ))
          : null}

        {isEmpty ? (
          <div className="rounded-xl border border-border bg-card px-4 py-8 text-center">
            {emptyNode}
          </div>
        ) : null}

        {!loading
          ? rows.map((row) => {
              const key = rowKey(row);
              const isSelected = selectedSet.has(key);
              const title = primaryCol ? (
                <div className="mb-3 min-w-0 break-words text-base font-semibold text-foreground">
                  {renderCellValue(primaryCol, row)}
                </div>
              ) : null;
              return (
                <div
                  key={key}
                  // Seçim kutusu içeren kart role=button olamaz (iç içe etkileşim, a11y).
                  role={clickable && !selectable ? "button" : undefined}
                  tabIndex={clickable && !selectable ? 0 : undefined}
                  data-state={isSelected ? "selected" : undefined}
                  onClick={clickable ? () => onRowClick?.(row) : undefined}
                  onKeyDown={rowKeyDown(row, true)}
                  className={cn(
                    "rounded-xl border border-border bg-card p-4 shadow-sm transition-all duration-200",
                    isSelected && "border-primary/40 bg-primary/5",
                    clickable &&
                      "cursor-pointer hover:border-ring/60 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
                  )}
                >
                  {selectable ? (
                    <div className="flex items-start gap-3">
                      <span onClick={(event) => event.stopPropagation()} className="pt-1">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(key)}
                          aria-label={labels.selectRow}
                        />
                      </span>
                      <div className="min-w-0 flex-1">{title}</div>
                    </div>
                  ) : (
                    title
                  )}
                  <dl className="space-y-2.5 text-sm">
                    {detailCols.map((column) => (
                      <div key={column.key} className="flex items-start justify-between gap-4">
                        <dt className="shrink-0 font-medium text-muted-foreground">
                          {column.header}
                        </dt>
                        <dd className="min-w-0 break-words text-end text-foreground">
                          {renderCellValue(column, row)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })
          : null}

        {caption ? <p className="pt-1 text-sm text-muted-foreground">{caption}</p> : null}
      </>
    );
  } else if (isAdvanced) {
    const headCellBase = cn(
      "border-b border-border align-middle font-medium text-muted-foreground",
      headHeight[density],
      cellPadding[density],
      stickyHeader ? "sticky top-0 z-10 bg-background" : "bg-muted/40"
    );

    body = (
      <div
        className={cn(
          "relative w-full overflow-auto",
          bordered && "rounded-xl border border-border"
        )}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
      >
        <table
          className="w-full caption-bottom border-separate border-spacing-0 text-sm"
          aria-label={ariaLabelProp ?? defaultTableLabel}
        >
          {caption ? (
            <caption className="px-4 py-2 text-start text-xs text-muted-foreground">
              {caption}
            </caption>
          ) : null}
          <thead>
            <tr>
              {selectable ? (
                <th scope="col" className={cn(headCellBase, "w-10 px-3")}>
                  <Checkbox
                    checked={headerChecked}
                    onCheckedChange={(checked) => toggleAll(checked === true)}
                    aria-label={labels.selectAll}
                    disabled={loading || visibleKeys.length === 0}
                  />
                </th>
              ) : null}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort(column)}
                  style={column.width !== undefined ? { width: column.width } : undefined}
                  className={cn(
                    headCellBase,
                    alignClasses[column.align ?? "left"],
                    column.headerClassName
                  )}
                >
                  {renderHeaderContent(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletonCount }).map((_, rowIndex) => (
                  <tr key={`skeleton-${rowIndex}`}>
                    {selectable ? (
                      <td className={cn("border-b border-border align-middle", cellPadding[density])}>
                        <Skeleton className="size-4 rounded-sm" />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          "border-b border-border align-middle",
                          cellPadding[density],
                          alignClasses[column.align ?? "left"]
                        )}
                      >
                        <Skeleton
                          className={cn(
                            "h-4 w-full max-w-[160px]",
                            (column.align ?? "left") === "right" && "ms-auto",
                            (column.align ?? "left") === "center" && "mx-auto"
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : null}

            {isEmpty ? (
              <tr>
                <td colSpan={totalCols} className="px-4 py-12 text-center">
                  {emptyNode}
                </td>
              </tr>
            ) : null}

            {!loading
              ? rows.map((row, index) => {
                  const key = rowKey(row);
                  const isSelected = selectedSet.has(key);
                  return (
                    <tr
                      key={key}
                      data-state={isSelected ? "selected" : undefined}
                      onClick={clickable ? () => onRowClick?.(row) : undefined}
                      onKeyDown={rowKeyDown(row)}
                      tabIndex={clickable ? 0 : undefined}
                      className={cn(
                        "transition-colors duration-200",
                        zebra && index % 2 === 1 && "bg-muted/30",
                        isSelected ? "bg-primary/5" : "hover:bg-muted/50",
                        clickable &&
                          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      )}
                    >
                      {selectable ? (
                        <td
                          onClick={(event) => event.stopPropagation()}
                          className={cn("border-b border-border align-middle", cellPadding[density])}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleRow(key)}
                            aria-label={labels.selectRow}
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          style={column.width !== undefined ? { width: column.width } : undefined}
                          className={cn(
                            "border-b border-border align-middle text-foreground",
                            cellPadding[density],
                            alignClasses[column.align ?? "left"],
                            column.className
                          )}
                        >
                          {renderCellValue(column, row)}
                        </td>
                      ))}
                    </tr>
                  );
                })
              : null}
          </tbody>
        </table>
      </div>
    );
  } else {
    // variant="simple" — shadcn Table primitifleri (eski DataTable / ResponsiveTable masaüstü).
    const cellClass = (column: DataTableColumn<T>) =>
      cn(alignClasses[column.align ?? "left"], column.className);

    body = (
      <Table aria-label={ariaLabelProp}>
        {caption ? <TableCaption>{caption}</TableCaption> : null}
        <TableHeader>
          <TableRow>
            {selectable ? (
              <TableHead className="w-10">
                <Checkbox
                  checked={headerChecked}
                  onCheckedChange={(checked) => toggleAll(checked === true)}
                  aria-label={labels.selectAll}
                  disabled={loading || visibleKeys.length === 0}
                />
              </TableHead>
            ) : null}
            {columns.map((column) => (
              <TableHead
                key={column.key}
                aria-sort={ariaSort(column)}
                style={column.width !== undefined ? { width: column.width } : undefined}
                className={cn(cellClass(column), column.headerClassName)}
              >
                {renderHeaderContent(column)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: skeletonCount }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {selectable ? (
                    <TableCell>
                      <Skeleton className="size-4 rounded-sm" />
                    </TableCell>
                  ) : null}
                  {columns.map((column) => (
                    <TableCell key={column.key} className={cellClass(column)}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : null}
          {isEmpty ? (
            <TableRow>
              <TableCell colSpan={totalCols} className="py-8 text-center">
                {emptyNode}
              </TableCell>
            </TableRow>
          ) : null}
          {!loading
            ? rows.map((row) => {
                const key = rowKey(row);
                const isSelected = selectedSet.has(key);
                return (
                  <TableRow
                    key={key}
                    data-state={isSelected ? "selected" : undefined}
                    onClick={clickable ? () => onRowClick?.(row) : undefined}
                    onKeyDown={rowKeyDown(row)}
                    tabIndex={clickable ? 0 : undefined}
                    className={cn(
                      clickable &&
                        "cursor-pointer hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      clickable && mobileLayout === "cards" && "focus-visible:ring-inset"
                    )}
                  >
                    {selectable ? (
                      <TableCell onClick={(event) => event.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(key)}
                          aria-label={labels.selectRow}
                        />
                      </TableCell>
                    ) : null}
                    {columns.map((column) => (
                      <TableCell key={column.key} className={cellClass(column)}>
                        {renderCellValue(column, row)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            : null}
        </TableBody>
      </Table>
    );
  }

  const showToolbar = Boolean(toolbar) || columnToggle;

  return (
    <div
      ref={ref}
      className={cn(asCards ? "space-y-3" : "w-full", className)}
    >
      {showToolbar ? (
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">{toolbar}</div>
          {columnToggle ? (
            <ColumnToggle
              columns={allColumns.map((c) => ({
                key: c.key,
                label: c.toggleLabel ?? (typeof c.header === "string" ? c.header : c.key),
                locked: c.hideable === false,
              }))}
              visibility={visibility}
              onVisibilityChange={setVisibility}
              align="end"
            />
          ) : null}
        </div>
      ) : null}

      {body}

      {paginated && !loading && sortedData.length > 0 ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPageState(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            {labels.previousPage}
          </Button>
          <span className="text-xs font-medium tabular-nums text-muted-foreground" aria-live="polite">
            {labels.pageStatus(currentPage, pageCount)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPageState(currentPage + 1)}
            disabled={currentPage >= pageCount}
          >
            {labels.nextPage}
            <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {selectable && bulkActions && bulkActions.length > 0 ? (
        <BulkActionBar
          position="static"
          count={selectedState.length}
          actions={bulkActions}
          onClearSelection={() => setSelectedState([])}
          className="mt-3"
        />
      ) : null}
    </div>
  );
}

const DataTable = React.forwardRef(DataTableInner) as (<T>(
  props: DataTableProps<T> & { ref?: React.Ref<HTMLDivElement> }
) => React.ReactElement | null) & { displayName?: string };
DataTable.displayName = "DataTable";

export { DataTable };
