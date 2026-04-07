from fastapi import APIRouter, Depends, HTTPException
from dependencies import get_current_user
from .schemas import (
    CreateGroupRequest, UpdateGroupRequest,
    AddMemberRequest, UpdateMemberRoleRequest,
    GroupResponse, MemberResponse,
)
from .services import (
    get_my_groups, get_group, create_group, update_group, archive_group,
    get_members, add_member, update_member_role, remove_member,
    GroupError,
)

groups_router = APIRouter(prefix="/api/groups", tags=["groups"])


# ── GROUPS ─────────────────────────────────────────────

@groups_router.get("/", response_model=list[GroupResponse])
def list_groups(user=Depends(get_current_user)):
    return [GroupResponse.model_validate(g) for g in get_my_groups(user)]


@groups_router.post("/", response_model=GroupResponse)
def create_group_route(body: CreateGroupRequest, user=Depends(get_current_user)):
    try:
        group = create_group(
            name=body.name,
            description=body.description,
            created_by=user,
        )
        return GroupResponse.model_validate(group)
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))


@groups_router.get("/{group_id}", response_model=GroupResponse)
def get_group_route(group_id: str, user=Depends(get_current_user)):
    try:
        group = get_group(group_id=group_id, user=user)
        return GroupResponse.model_validate(group)
    except GroupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@groups_router.patch("/{group_id}", response_model=GroupResponse)
def update_group_route(group_id: str, body: UpdateGroupRequest, user=Depends(get_current_user)):
    try:
        group = update_group(
            group_id=group_id,
            user=user,
            name=body.name,
            description=body.description,
        )
        return GroupResponse.model_validate(group)
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))


@groups_router.delete("/{group_id}")
def archive_group_route(group_id: str, user=Depends(get_current_user)):
    try:
        archive_group(group_id=group_id, user=user)
        return {"detail": "Group archived"}
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── MEMBERS ────────────────────────────────────────────

@groups_router.get("/{group_id}/members", response_model=list[MemberResponse])
def list_members(group_id: str, user=Depends(get_current_user)):
    try:
        memberships = get_members(group_id=group_id, user=user)
        return [
            MemberResponse(
                id=m.id,
                user_id=m.user.id,
                user_email=m.user.email,
                role=m.role,
                joined_at=m.joined_at,
            )
            for m in memberships
        ]
    except GroupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@groups_router.post("/{group_id}/members", response_model=MemberResponse)
def add_member_route(group_id: str, body: AddMemberRequest, user=Depends(get_current_user)):
    try:
        membership = add_member(
            group_id=group_id,
            target_user_id=str(body.user_id),
            role=body.role,
            requesting_user=user,
        )
        return MemberResponse(
            id=membership.id,
            user_id=membership.user.id,
            user_email=membership.user.email,
            role=membership.role,
            joined_at=membership.joined_at,
        )
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))


@groups_router.patch("/{group_id}/members/{user_id}", response_model=MemberResponse)
def update_member_route(
    group_id: str,
    user_id: str,
    body: UpdateMemberRoleRequest,
    user=Depends(get_current_user),
):
    try:
        membership = update_member_role(
            group_id=group_id,
            target_user_id=user_id,
            role=body.role,
            requesting_user=user,
        )
        return MemberResponse(
            id=membership.id,
            user_id=membership.user.id,
            user_email=membership.user.email,
            role=membership.role,
            joined_at=membership.joined_at,
        )
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))


@groups_router.delete("/{group_id}/members/{user_id}")
def remove_member_route(group_id: str, user_id: str, user=Depends(get_current_user)):
    try:
        remove_member(
            group_id=group_id,
            target_user_id=user_id,
            requesting_user=user,
        )
        return {"detail": "Member removed"}
    except GroupError as e:
        raise HTTPException(status_code=400, detail=str(e))