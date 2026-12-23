package api

import (
	"github.com/gin-gonic/gin"
	"github.com/slotopol/server/core"
	"github.com/slotopol/server/game/slot/fivebet/goldentiger"
)

func ApiGoldenTigerSpin(c *gin.Context) {
	var arg struct {
		CID uint64  `json:"cid" binding:"required"`
		Bet float64 `json:"bet" binding:"required,gt=0"`
	}
	if err := c.ShouldBindJSON(&arg); err != nil {
		Ret400(c, 0, err)
		return
	}

	user, al := core.MustAdmin(c, arg.CID)
	if user == nil || al&core.ALmember == 0 {
		Ret403(c, AEC_club_info_noaccess, ErrNoAccess)
		return
	}

	var props core.Props
	has, err := core.XormStorage.Where("cid = ? AND uid = ?", arg.CID, user.UID).Get(&props)
	if err != nil {
		Ret500(c, 0, err)
		return
	}
	if !has || props.Wallet < arg.Bet {
		Ret403(c, AEC_club_info_noaccess, ErrNoMoney)
		return
	}

	res, err := goldentiger.Spin(arg.Bet)
	if err != nil {
		Ret500(c, 0, err)
		return
	}

	newWallet := props.Wallet - arg.Bet + res.TotalWin
	session := core.XormStorage.NewSession()
	defer session.Close()
	if err := session.Begin(); err != nil {
		Ret500(c, 0, err)
		return
	}
	if _, err := session.Where("cid = ? AND uid = ?", arg.CID, user.UID).Cols("wallet").Update(&core.Props{Wallet: newWallet}); err != nil {
		_ = session.Rollback()
		Ret500(c, 0, err)
		return
	}
	if _, err := session.Insert(&core.Walletlog{
		CID:    arg.CID,
		UID:    user.UID,
		Wallet: res.TotalWin - arg.Bet,
	}); err != nil {
		_ = session.Rollback()
		Ret500(c, 0, err)
		return
	}
	if err := session.Commit(); err != nil {
		Ret500(c, 0, err)
		return
	}

	RetOk(c, gin.H{
		"grid":       res.Grid,
		"winLines":   res.WinLines,
		"multiplier": res.Multiplier,
		"totalWin":   res.TotalWin,
		"wallet":     newWallet,
	})
}
