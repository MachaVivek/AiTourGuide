"use client"

import * as React from "react"
import {
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
} from "@tabler/icons-react"
import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"

import type {
    ColumnDef,
    SortingState,
} from "@tanstack/react-table"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"

export const userSchema = z.object({
    id: z.number(),
    email: z.string(),
    name: z.string(),
    chats_count: z.number(),
    collections_count: z.number(),
    enrolled_date: z.string(),
    phone_number: z.string().optional(),
    date_of_birth: z.string().optional(),
    fields_interested: z.array(z.string()),
    rating: z.number().optional(),
    feedback: z.string().optional(),
})

const columns: ColumnDef<z.infer<typeof userSchema>>[] = [
    {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => {
            return <UserProfileDrawer user={row.original} />
        },
    },
    {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => row.original.name,
    },
    {
        accessorKey: "chats_count",
        header: "Chats Count",
        cell: ({ row }) => row.original.chats_count,
    },
    {
        accessorKey: "collections_count",
        header: "Collections Count",
        cell: ({ row }) => row.original.collections_count,
    },
    {
        accessorKey: "enrolled_date",
        header: "Enrolled Date",
        cell: ({ row }) => row.original.enrolled_date,
    },
]

export function DataTable({
    data: initialData,
}: {
    data: z.infer<typeof userSchema>[]
}) {
    const [data] = React.useState(() => initialData)
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            pagination,
        },
        getRowId: (row) => row.id.toString(),
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
    })

    return (
        <Tabs
            defaultValue="users"
            className="w-full flex-col justify-start gap-6"
        >
            <div className="flex items-center justify-between px-4 lg:px-6">
                <TabsList>
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent
                value="users"
                className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6"
            >
                <div className="overflow-hidden rounded-lg border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b bg-muted/50">
                                <tr>
                                    {table.getHeaderGroups().map((headerGroup) =>
                                        headerGroup.headers.map((header) => (
                                            <th
                                                key={header.id}
                                                className="h-12 px-4 text-left align-middle font-medium text-muted-foreground"
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </th>
                                        ))
                                    )}
                                </tr>

                            </thead>
                            <tbody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <tr
                                            key={row.id}
                                            className="border-b transition-colors hover:bg-muted/50"
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <td key={cell.id} className="p-4 align-middle">
                                                    {flexRender(
                                                        cell.column.columnDef.cell,
                                                        cell.getContext()
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={columns.length}
                                            className="h-24 text-center"
                                        >
                                            No results.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="flex items-center justify-between px-4">
                    <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
                        Showing {table.getRowModel().rows.length} of{" "}
                        {table.getFilteredRowModel().rows.length} row(s).
                    </div>
                    <div className="flex w-full items-center gap-8 lg:w-fit">
                        <div className="hidden items-center gap-2 lg:flex">
                            <Label htmlFor="rows-per-page" className="text-sm font-medium">
                                Rows per page
                            </Label>
                            <Select
                                value={`${table.getState().pagination.pageSize}`}
                                onValueChange={(value) => {
                                    table.setPageSize(Number(value))
                                }}
                            >
                                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                                    <SelectValue
                                        placeholder={table.getState().pagination.pageSize}
                                    />
                                </SelectTrigger>
                                <SelectContent side="top">
                                    {[10, 20, 30, 40, 50].map((pageSize) => (
                                        <SelectItem key={pageSize} value={`${pageSize}`}>
                                            {pageSize}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex w-fit items-center justify-center text-sm font-medium">
                            Page {table.getState().pagination.pageIndex + 1} of{" "}
                            {table.getPageCount()}
                        </div>
                        <div className="ml-auto flex items-center gap-2 lg:ml-0">
                            <Button
                                variant="outline"
                                className="hidden h-8 w-8 p-0 lg:flex"
                                onClick={() => table.setPageIndex(0)}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <span className="sr-only">Go to first page</span>
                                <IconChevronsLeft />
                            </Button>
                            <Button
                                variant="outline"
                                className="size-8"
                                size="icon"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <span className="sr-only">Go to previous page</span>
                                <IconChevronLeft />
                            </Button>
                            <Button
                                variant="outline"
                                className="size-8"
                                size="icon"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Go to next page</span>
                                <IconChevronRight />
                            </Button>
                            <Button
                                variant="outline"
                                className="hidden size-8 lg:flex"
                                size="icon"
                                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Go to last page</span>
                                <IconChevronsRight />
                            </Button>
                        </div>
                    </div>
                </div>
            </TabsContent>

            <TabsContent
                value="reports"
                className="flex flex-col items-center justify-center px-4 lg:px-6 min-h-[400px]"
            >
                <div className="text-center space-y-4">
                    <h2 className="text-2xl font-semibold text-muted-foreground">
                        Upcoming Feature
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Reports feature will be available soon
                    </p>
                </div>
            </TabsContent>
        </Tabs>
    )
}

function UserProfileDrawer({ user }: { user: z.infer<typeof userSchema> }) {
    return (
        <Drawer direction="right">
            <DrawerTrigger asChild>
                <Button variant="link" className="text-foreground w-fit px-0 text-left">
                    {user.email}
                </Button>
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader className="gap-1">
                    <DrawerTitle>User Profile</DrawerTitle>
                    <DrawerDescription>
                        Detailed information about the user
                    </DrawerDescription>
                </DrawerHeader>
                <div className="flex flex-col gap-6 overflow-y-auto px-4 pb-4">
                    {/* BASIC INFO */}
                    <div className="rounded-xl border bg-muted/30 p-4">
                        <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Basic Information
                        </h3>
                        <div className="my-2"> <InfoItem label="Email" value={user.email} /></div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <InfoItem label="Name" value={user.name} />

                            {user.phone_number && (
                                <InfoItem label="Phone Number" value={user.phone_number} />
                            )}
                            {user.date_of_birth && (
                                <InfoItem label="Date of Birth" value={user.date_of_birth} />
                            )}
                        </div>
                    </div>

                    {/* INTERESTS */}
                    <div className="rounded-xl border bg-muted/30 p-4">
                        <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Interests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {user.fields_interested?.length > 0 ? (
                                user.fields_interested.map((field: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="px-2 py-1">
                                        {field}
                                    </Badge>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">No fields specified</p>
                            )}
                        </div>
                    </div>

                    {/* FEEDBACK & RATING */}
                    {(user.rating !== undefined || user.feedback) && (
                        <div className="rounded-xl border bg-muted/30 p-4">
                            <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                Feedback
                            </h3>
                            <div className="space-y-2">
                                {user.rating !== undefined && (
                                    <div className="flex items-center justify-between">
                                        <Label className="text-sm font-medium text-muted-foreground">
                                            Rating
                                        </Label>
                                        <p className="text-base font-semibold text-primary">
                                            ⭐ {user.rating.toFixed(1)} / 5
                                        </p>
                                    </div>
                                )}
                                {user.feedback && (
                                    <p className="text-sm text-muted-foreground italic">
                                        “{user.feedback}”
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ACTIVITY */}
                    <div className="rounded-xl border bg-muted/30 p-4">
                        <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Activity Overview
                        </h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Stat label="Chats" value={user.chats_count} />
                            <Stat label="Collections" value={user.collections_count} />
                        </div>
                        <div className="my-2">
                            <Stat label="Enrolled Date" value={user.enrolled_date} />
                        </div>
                    </div>
                </div>
                <DrawerFooter>
                    <DrawerClose asChild>
                        <Button variant="outline">Close</Button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="flex flex-col items-start rounded-lg bg-background p-3 shadow-sm">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {label}
            </p>
            <p className="text-lg font-semibold text-foreground">{value}</p>
        </div>
    )
}

function InfoItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="space-y-1">
            <Label className="text-sm font-medium text-muted-foreground">
                {label}
            </Label>
            <p className="text-base font-medium text-foreground">{value}</p>
        </div>
    )
}