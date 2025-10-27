import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Clock } from 'lucide-react';
import { ShiftTemplate } from '@shared/schema';
import { ShiftTemplateDialog } from '@/components/shifts/ShiftTemplateDialog';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function ShiftTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<ShiftTemplate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: templates = [], isLoading } = useQuery<ShiftTemplate[]>({
    queryKey: ['/api/shift-templates'],
  });

  const getShiftTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      clinical: 'bg-shift-clinical text-shift-clinical-foreground',
      academic: 'bg-shift-academic text-shift-academic-foreground',
      on_call: 'bg-shift-oncall text-shift-oncall-foreground',
      leave: 'bg-shift-leave text-shift-leave-foreground',
    };
    return colors[type] || 'bg-muted text-muted-foreground';
  };

  const handleAddNew = () => {
    setSelectedTemplate(null);
    setDialogOpen(true);
  };

  const handleEdit = (template: ShiftTemplate) => {
    setSelectedTemplate(template);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Shift Templates</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Configure shift types, colors, and staffing requirements
          </p>
        </div>
        <Button onClick={handleAddNew} data-testid="button-add-template">
          <Plus className="mr-2 h-4 w-4" />
          Add Template
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading templates...
          </CardContent>
        </Card>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No shift templates</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get started by creating your first shift template
            </p>
            <Button onClick={handleAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Add Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card key={template.id} className="hover-elevate transition-shadow" data-testid={`card-template-${template.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: template.color }}
                      />
                      {template.title}
                    </CardTitle>
                    <CardDescription className="text-xs mt-1">
                      {template.startTime} - {template.endTime}
                    </CardDescription>
                  </div>
                  <Badge
                    className={`text-xs font-semibold ${getShiftTypeColor(template.type)}`}
                  >
                    {template.type.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {template.description && (
                  <p className="text-sm text-muted-foreground">
                    {template.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Swap Approval:</span>
                  <Badge variant={template.requiresApprovalForSwap ? 'default' : 'secondary'} className="text-xs">
                    {template.requiresApprovalForSwap ? 'Required' : 'Auto-approve'}
                  </Badge>
                </div>

                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(template)}
                    data-testid={`button-edit-template-${template.id}`}
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    data-testid={`button-delete-template-${template.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ShiftTemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        template={selectedTemplate}
      />
    </div>
  );
}
