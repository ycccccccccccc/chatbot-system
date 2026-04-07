from .models import Group, GroupMembership, GroupStatus, GroupMemberRole
from django.conf import settings

User = settings.AUTH_USER_MODEL


class GroupError(Exception):
    pass


# ── GROUP CRUD ─────────────────────────────────────────

def get_my_groups(user):
    return Group.objects.filter(
        memberships__user=user,
        status=GroupStatus.ACTIVE,
    ).order_by("-created_at")


def get_group(group_id, user):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        raise GroupError("Group not found")

    if not GroupMembership.objects.filter(group=group, user=user).exists():
        raise GroupError("You are not a member of this group")

    return group


def create_group(name, description, created_by):
    if Group.objects.filter(name=name, status=GroupStatus.ACTIVE).exists():
        raise GroupError("A group with this name already exists")

    group = Group.objects.create(
        name=name,
        description=description,
        created_by=created_by,
    )

    # creator becomes admin automatically
    GroupMembership.objects.create(
        user=created_by,
        group=group,
        role=GroupMemberRole.ADMIN,
    )

    return group


def update_group(group_id, user, name=None, description=None):
    group = get_group(group_id, user)
    _require_group_role(group, user, GroupMemberRole.ADMIN)

    if name:
        if Group.objects.exclude(id=group_id).filter(name=name, status=GroupStatus.ACTIVE).exists():
            raise GroupError("A group with this name already exists")
        group.name = name

    if description is not None:
        group.description = description

    group.save()
    return group


def archive_group(group_id, user):
    group = get_group(group_id, user)
    _require_group_role(group, user, GroupMemberRole.ADMIN)

    group.status = GroupStatus.ARCHIVED
    group.save()


# ── MEMBERSHIP ─────────────────────────────────────────

def get_members(group_id, user):
    group = get_group(group_id, user)
    return GroupMembership.objects.filter(group=group).select_related("user")


def add_member(group_id, target_user_id, role, requesting_user):
    from django.contrib.auth import get_user_model
    User = get_user_model()

    group = get_group(group_id, requesting_user)
    _require_group_role(group, requesting_user, GroupMemberRole.ADMIN)

    try:
        target_user = User.objects.get(id=target_user_id)
    except User.DoesNotExist:
        raise GroupError("User not found")

    if GroupMembership.objects.filter(group=group, user=target_user).exists():
        raise GroupError("User is already a member")

    if role not in GroupMemberRole.values:
        raise GroupError(f"Invalid role: {role}")

    return GroupMembership.objects.create(
        user=target_user,
        group=group,
        role=role,
    )


def update_member_role(group_id, target_user_id, role, requesting_user):
    group = get_group(group_id, requesting_user)
    _require_group_role(group, requesting_user, GroupMemberRole.ADMIN)

    if role not in GroupMemberRole.values:
        raise GroupError(f"Invalid role: {role}")

    try:
        membership = GroupMembership.objects.get(group=group, user_id=target_user_id)
    except GroupMembership.DoesNotExist:
        raise GroupError("Member not found")

    # prevent removing last admin
    if membership.role == GroupMemberRole.ADMIN and role != GroupMemberRole.ADMIN:
        admin_count = GroupMembership.objects.filter(
            group=group, role=GroupMemberRole.ADMIN
        ).count()
        if admin_count <= 1:
            raise GroupError("Cannot demote the last admin")

    membership.role = role
    membership.save()
    return membership


def remove_member(group_id, target_user_id, requesting_user):
    group = get_group(group_id, requesting_user)
    _require_group_role(group, requesting_user, GroupMemberRole.ADMIN)

    try:
        membership = GroupMembership.objects.get(group=group, user_id=target_user_id)
    except GroupMembership.DoesNotExist:
        raise GroupError("Member not found")

    # prevent removing last admin
    if membership.role == GroupMemberRole.ADMIN:
        admin_count = GroupMembership.objects.filter(
            group=group, role=GroupMemberRole.ADMIN
        ).count()
        if admin_count <= 1:
            raise GroupError("Cannot remove the last admin")

    membership.delete()


# ── INTERNAL ───────────────────────────────────────────

def _require_group_role(group, user, required_role):
    role_hierarchy = {
        GroupMemberRole.VIEWER: 0,
        GroupMemberRole.EDITOR: 1,
        GroupMemberRole.ADMIN: 2,
    }
    try:
        membership = GroupMembership.objects.get(group=group, user=user)
    except GroupMembership.DoesNotExist:
        raise GroupError("You are not a member of this group")

    if role_hierarchy[membership.role] < role_hierarchy[required_role]:
        raise GroupError("Insufficient permissions")