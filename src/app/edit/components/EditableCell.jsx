import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function EditableCell({ 
  value, 
  onSave, 
  type = 'text',
  formatValue = (v) => v 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);

  const handleSave = async () => {
    await onSave(editValue);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex gap-2">
        <Input
          type={type}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          className="w-32"
          autoFocus
        />
        <Button size="sm" onClick={handleSave}>✓</Button>
        <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>✕</Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span>{formatValue(value)}</span>
      <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
        ✎
      </Button>
    </div>
  );
} 