"use client";
import { Moon, Sun } from "@gravity-ui/icons";
import { Switch } from "@heroui/react";

import { useTheme } from "next-themes";

export function ThemeSwitch() {
  const icons = {
    darkMode: {
      off: Moon,
      on: Sun,
      selectedControlClass: "",
    },
  };
  const { theme, setTheme } = useTheme();

  return (
    // <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
    //   Toggle {theme === "dark" ? "Light" : "Dark"} Mode
    // </button>
    <div className="flex gap-3">
      <Switch
        isSelected={theme === "dark"}
        onChange={(isSelected) => setTheme(isSelected ? "dark" : "light")}
        aria-label="Toggle dark mode"
        size="lg"
      >
        {({ isSelected }) => (
          <Switch.Content>
            <Switch.Control
              className={isSelected ? "YOUR_DARK_SELECTED_CLASS" : ""}
            >
              <Switch.Thumb>
                <Switch.Icon>
                  {isSelected ? (
                    <Moon className="size-3 text-inherit" />
                  ) : (
                    <Sun className="size-3 text-inherit" />
                  )}
                </Switch.Icon>
              </Switch.Thumb>
            </Switch.Control>
          </Switch.Content>
        )}
      </Switch>
    </div>
  );
}
