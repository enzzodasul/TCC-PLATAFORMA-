package goldentiger

import "testing"

func TestSpinProducesValidGridAndPayouts(t *testing.T) {
	for i := 0; i < 50; i++ {
		res, err := Spin(5.0)
		if err != nil {
			t.Fatalf("unexpected spin error: %v", err)
		}
		for c := 0; c < 3; c++ {
			for r := 0; r < 3; r++ {
				if res.Grid[c][r] < 1 || res.Grid[c][r] > 7 {
					t.Fatalf("invalid symbol id %d at [%d][%d]", res.Grid[c][r], c, r)
				}
			}
		}
		if res.TotalWin < 0 {
			t.Fatalf("negative totalWin: %f", res.TotalWin)
		}
		if res.Multiplier != 1 && res.Multiplier != 10 {
			t.Fatalf("unexpected multiplier: %d", res.Multiplier)
		}
	}
}
