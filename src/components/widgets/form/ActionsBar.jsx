import { DEFAULT_BTN, getFilledButtons, getIconColor, isFilled, isRawCss } from "@/utils/ColorUtils";
import { Button } from "@base-ui/react";
import { icons } from "lucide-react";
import React from "react";

export default function ActionsBar ({
        metadata,
        item,
        actions,
        onAction
}) {
    return (
        <div className="flex items-center gap-1.5">
            {actions?.map((action, index) => {
            const Icon = icons[action.icon] ?? null;
            const colorKey = String(action?.color || "").toLowerCase().trim();
            const filled = isFilled(colorKey);

            return (
                <Button
                key={action.code ?? action.name ?? index}
                type="button"
                onClick={() => onAction(metadata, item, action)}
                className={`h-10 px-3 inline-flex flex-row items-center justify-center gap-2 border font-medium text-xs leading-normal rounded shadow-sm transition-colors cursor-pointer ${
                    filled ? getFilledButtons(colorKey) : DEFAULT_BTN
                }`}
                >
                {Icon && (
                    <Icon
                    style={!filled && isRawCss(colorKey) ? { color: action.color } : undefined}
                    className={`h-4 w-4 shrink-0 ${
                        filled
                        ? "text-white"
                        : getIconColor(colorKey) || "text-slate-400 dark:text-slate-500"
                    }`}
                    />
                )}
                <span className="truncate max-w-[120px]">{action.name}</span>
                </Button>
            );
            })}
        </div>
    )
}