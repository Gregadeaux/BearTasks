"use client";

import type { SpaceTree } from "@/types/pm";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Props {
  /** null keeps it closed */
  spaces: SpaceTree[] | null;
  currentListId: string;
  onPick: (listId: string) => void;
  onClose: () => void;
}

export function MoveDialog({ spaces, currentListId, onPick, onClose }: Props) {
  return (
    <Dialog open={spaces !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Move to list</DialogTitle>
        </DialogHeader>
        <Command>
          <CommandInput placeholder="Find a list" />
          <CommandList>
            <CommandEmpty>No other lists.</CommandEmpty>
            {spaces?.map((space) => {
              const lists = space.lists.filter((l) => l.id !== currentListId);
              if (!lists.length) return null;
              return (
                <CommandGroup key={space.id} heading={space.name}>
                  {lists.map((l) => (
                    <CommandItem
                      key={l.id}
                      value={`${space.name} ${l.name} ${l.id}`}
                      onSelect={() => {
                        onClose();
                        onPick(l.id);
                      }}
                    >
                      {l.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
