package api

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/slotopol/server/core"
)

func TestAdminPermissions(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	SetupRouter(r)

	// 1. Unauthenticated request must return 401
	w := httptest.NewRecorder()
	req, _ := http.NewRequest(http.MethodGet, "/admin/users", nil)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for unauthenticated /admin/users, got %d", w.Code)
	}

	// 2. Verify ALadmin bitmask constant is distinct from ALmember
	if core.ALadmin&core.ALmember != 0 && core.ALadmin == core.ALmember {
		t.Fatalf("ALadmin must be distinct from ALmember")
	}
}
