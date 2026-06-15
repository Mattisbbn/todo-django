from django.shortcuts import get_object_or_404
from ninja import Router
from .models import Task
from .schemas import TaskIn, TaskOut

router = Router()


@router.get("/", response=list[TaskOut])
def list_tasks(request):
    return Task.objects.all()

@router.post("/", response=TaskOut)
def create_task(request, data: TaskIn):
    task = Task.objects.create(**data.dict())
    return task

@router.put("/{task_id}/", response=TaskOut)
def update_task(request, task_id: int, data: TaskIn):
    task = get_object_or_404(Task, id=task_id)
    for attr, value in data.dict().items():
        setattr(task, attr, value)
    task.save()
    return task

@router.delete("/{task_id}/")
def delete_task(request, task_id: int):
    task = get_object_or_404(Task, id=task_id)
    task.delete()
    return {"success": True}

@router.get("/{task_id}", response=TaskOut)
def get_task(request, task_id: int):
    task = Task.objects.get(id=task_id)
    return task