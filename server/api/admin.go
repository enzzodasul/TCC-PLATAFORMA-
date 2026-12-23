package api

import (
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/slotopol/server/core"
)

type AdminUserView struct {
	UID    uint64 `json:"uid"`
	Email  string `json:"email"`
	Name   string `json:"name"`
	Status int    `json:"status"`
}

func ApiAdminUsers(c *gin.Context) {
	if _, al := core.MustAdmin(c, 0); al&core.ALadmin == 0 {
		Ret403(c, AEC_club_info_noaccess, ErrNoAccess)
		return
	}

	var users []core.User
	if err := core.XormStorage.Desc("uid").Limit(100).Find(&users); err != nil {
		Ret500(c, 0, err)
		return
	}

	res := make([]AdminUserView, 0, len(users))
	for _, u := range users {
		res = append(res, AdminUserView{
			UID:    u.UID,
			Email:  u.Email,
			Name:   u.Name,
			Status: int(u.Status),
		})
	}
	RetOk(c, gin.H{"users": res, "total": len(res)})
}

func ApiAdminHistory(c *gin.Context) {
	if _, al := core.MustAdmin(c, 0); al&core.ALadmin == 0 {
		Ret403(c, AEC_club_info_noaccess, ErrNoAccess)
		return
	}

	limit := 50
	if l, err := strconv.Atoi(c.Query("limit")); err == nil && l > 0 && l <= 200 {
		limit = l
	}

	var walletLogs []core.Walletlog
	if err := core.XormStorage.Desc("id").Limit(limit).Find(&walletLogs); err != nil {
		Ret500(c, 0, err)
		return
	}

	var stories []core.Story
	if err := core.XormStorage.Desc("id").Limit(limit).Find(&stories); err != nil {
		Ret500(c, 0, err)
		return
	}

	RetOk(c, gin.H{
		"walletLogs": walletLogs,
		"stories":    stories,
	})
}
