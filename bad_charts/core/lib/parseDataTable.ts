import { SeriesTrendBase } from "../../window-trends";
import { useTimeZoneStore } from "@/core/stores";
import { Iterator } from "@/core/utils";
import * as d3 from "d3";
import { SeriesProfileBase } from "../../window-profile";
import { Formats } from "@/core/echarts";

export type DataRow = { label: string; row: Record<string, string> };

const actionFormat = (format: string) =>
    d3
        .formatLocale({
            decimal: ".",
            currency: ["$", ""],
            grouping: [3],
            thousands: " ",
        })
        .format(format);

export function parseDataTable(
    serieses: Pick<SeriesTrendBase | SeriesProfileBase, "chartSeries" | "title">[],
): Record<string, string | null | undefined | number>[] {
    const tzStore = useTimeZoneStore();
    const dataTable: Record<string, string | null | undefined | number>[] = [];
    let rowIndex = 0;

    const iterators = serieses.map(
        (s) =>
            new Iterator<[number | Date, number, string, string]>(
                s.chartSeries.data! as Array<[number | Date, number, string, string]>,
            ),
    );

    const whileIf = () => iterators.map((iterator) => iterator.isDone()).includes(false);
    while (whileIf()) {
        const rowTable: Record<string, string | null | undefined | number> = {
            id: `${rowIndex}`,
            parentId: null,
        };
        rowIndex++;
        const valuePoint = iterators.filter((iterator) => iterator.getCurrent() != null);
        if (serieses[0] instanceof SeriesTrendBase) {
            const values = valuePoint.map((iterator) => (iterator.getCurrent()![0] as Date).getTime());
            const minTime = Math.min(...values);
            rowTable.label = tzStore.toZonedString(new Date(minTime));
        } else {
            const values = valuePoint.map((iterator) => iterator.getCurrent()![0] as number);
            const value = Math.min(...values);
            rowTable.label = actionFormat(Formats.NumberTwoDigits)(value);
        }

        iterators.forEach((iterator, index) => {
            if (iterator.getCurrent() != null) {
                rowTable[`row.${serieses[index].title}`] = actionFormat(Formats.NumberTwoDigits)(
                    iterator.getCurrent()![1],
                );
                iterator.next();
            } else {
                rowTable[`row.${serieses[index].title}`] = "";
            }
        });
        dataTable.push(rowTable);
        // && iterator.getCurrent().time.getTime() === minTime
    }
    return dataTable;
}
