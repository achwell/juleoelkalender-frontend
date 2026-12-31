import ActionKnapper from "@/components/ActionKnapper";
import FullScreenLoader from "@/components/FullScreenLoader";
import QueryLoadError from "@/components/QueryLoadError";
import H1 from "@/components/layout/H1";
import ModalDialog from "@/components/ModalDialog";
import UsersTable from "@/components/tables/usersTable/UsersTable";
import { useDeleteUserMutation, useGetUsersQuery } from "@/redux/api/userApi";
import { useAppSelector } from "@/redux/hooks";
import { ButtonType } from "@/types/ButtonProps";
import { User } from "@/types/generated";
import { getNameOfUser, handleErrorWithStatus } from "@/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

const UsersPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAppSelector((state) => state.authState);
  const { data: users, refetch, isError } = useGetUsersQuery();
  const [deleteUserRequest, { isLoading: isDeleting }] = useDeleteUserMutation();
  const deleteUser = async (...args: Parameters<typeof deleteUserRequest>) => {
    const result = await deleteUserRequest(...args);

    if ("data" in result && selectedUser) {
      toast.success(t("delete.deleted", { name: getNameOfUser(selectedUser) }));
      await refetch();
      navigate("/admin/users");
    } else if ("error" in result && result.error) {
      handleErrorWithStatus(t, result.error);
      await refetch();
    }
    close();
    setSelectedUser(undefined);

    return result;
  };

  const [showDelete, setShowDelete] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User>();

  const deleteUsr = () => {
    if (selectedUser?.id) {
      deleteUser(selectedUser.id);
    }
  };

  const viewUser = async (value: User) => {
    setShowDelete(false);
    setSelectedUser(value);
    if (value.id) {
      navigate(`/admin/users/${value.id}`);
    }
  };

  const showDeleteUser = (value: User) => {
    setSelectedUser(value);
    setShowDelete(true);
  };

  const close = () => {
    setSelectedUser(undefined);
    setShowDelete(false);
  };

  if (isError) {
    return <QueryLoadError onRetry={() => void refetch()} />;
  }

  if (!currentUser || !users) {
    return <FullScreenLoader />;
  }

  return (
    <div className="w-full p-4">
      <H1>{t("pages.users.header")}</H1>
      <ModalDialog show={showDelete} hide={close} title={t("delete.delete", { name: getNameOfUser(selectedUser) })}>
        <p className="mt-2 mb-2 text-gray-500">
          {t("delete.confirmdeletetext", { name: getNameOfUser(selectedUser) })}
        </p>
        <ActionKnapper
          buttons={[
            {
              onClick: deleteUsr,
              icon: ButtonType.DELETE,
              text: isDeleting
                ? t("delete.deleting")
                : t("delete.confirmdeletemessage", {
                    name: getNameOfUser(selectedUser),
                  }),
              disabled: isDeleting,
            },
            {
              onClick: close,
              icon: ButtonType.CANCEL,
              text: t("buttons.cancel"),
            },
          ]}
        />
      </ModalDialog>
      <UsersTable
        users={users}
        viewUser={viewUser}
        showDeleteUser={showDeleteUser}
        showAddUser={async () => await navigate("/admin/users/new")}
        callback={refetch}
      />
    </div>
  );
};

export default UsersPage;
