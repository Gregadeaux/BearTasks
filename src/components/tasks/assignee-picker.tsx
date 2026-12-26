"use client";

import { initials } from "@/lib/format";
import { useTeam } from "@/components/auth/team-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Props {
  selected: string[];
  onToggle: (userId: string, assigned: boolean) => void;
  children: React.ReactNode;
}

export function AssigneePicker({ selected, onToggle, children }: Props) {
  const { team } = useTeam();
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" aria-label="Assignees" />}>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-0">
        <Command>
          <CommandInput placeholder="Find teammate" />
          <CommandList>
            <CommandEmpty>Nobody found.</CommandEmpty>
            {team.map((p) => {
              const on = selected.includes(p.id);
              return (
                <CommandItem key={p.id} value={`${p.display_name} ${p.id}`} data-checked={on} onSelect={() => onToggle(p.id, !on)}>
                  <Avatar size="sm">
                    {p.avatar_url && <AvatarImage src={p.avatar_url} alt="" referrerPolicy="no-referrer" />}
                    <AvatarFallback>{initials(p.display_name)}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">{p.display_name}</span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
